import { addDoc, arrayRemove, arrayUnion, collection, deleteDoc, deleteField, doc, getDocs, serverTimestamp, setDoc, updateDoc, writeBatch } from "firebase/firestore";
import { auth, db } from "./firebase";
import { toCustomerMeasure, type MeasureKey, type Measurements, type OrganizationType, type Status } from "./orders";

export interface OrderInput {
  productName: string;
  selectedColor: string;
  selectedSize: string;
  quantity: number;
  productPrice?: number;
  specialRequests: string;
  /** 직접 전달하는 주문은 빈 글자 */
  deliveryAddress: string;
  orderDate: string;
  dueDate: string;
  shippedDate: string;
  paid?: boolean;
  measurements: Measurements;
  status: Status;
}

const customerMeasures = (values: Measurements) =>
  Object.fromEntries(Object.entries(values).map(([key, value]) => [key, toCustomerMeasure(key as MeasureKey, value as string)]));

/** 주문과 손님의 기본 사이즈, 치수, 주소를 함께 저장한다. 둘 중 하나만 저장되는 일은 없다. */
export async function saveOrder(
  customer: { id: string; name?: string; phone?: string; email?: string; organization?: string },
  input: OrderInput,
  orderId: string | null,
  customerChanges: { size?: string; address?: string; measurements: Measurements },
) {
  const batch = writeBatch(db);
  const { productPrice, orderDate, dueDate, shippedDate, paid, ...rest } = input;
  if (orderId) {
    batch.update(doc(db, "orders", orderId), {
      ...rest,
      productPrice: productPrice ?? deleteField(),
      orderDate: orderDate || deleteField(),
      dueDate: dueDate || deleteField(),
      shippedDate: shippedDate || deleteField(),
      ...(paid === undefined ? {} : { paid }),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(doc(collection(db, "orders")), {
      ...rest,
      ...(productPrice === undefined ? {} : { productPrice }),
      ...(dueDate ? { dueDate } : {}),
      ...(shippedDate ? { shippedDate } : {}),
      orderDate,
      paid: paid ?? false,
      source: "verbal",
      customerId: customer.id,
      customerName: customer.name ?? "",
      customerPhone: customer.phone ?? "",
      customerEmail: customer.email ?? "",
      customerOrganization: customer.organization ?? "",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  const { size, address, measurements } = customerChanges;
  if (size || address || Object.keys(measurements).length) {
    batch.update(doc(db, "users", customer.id), { ...(size ? { size } : {}), ...(address ? { address } : {}), ...customerMeasures(measurements), updatedAt: serverTimestamp() });
  }
  await batch.commit();
}

export interface OrderChanges {
  status?: Status;
  paid?: boolean;
  /** 빈 글자면 출고일을 지운다. */
  shippedDate?: string;
}

export const updateOrder = (id: string, { shippedDate, ...changes }: OrderChanges) =>
  updateDoc(doc(db, "orders", id), {
    ...changes,
    ...(shippedDate === undefined ? {} : { shippedDate: shippedDate || deleteField() }),
    updatedAt: serverTimestamp(),
  });

export interface CustomerInput {
  name: string;
  phone: string;
  organization: string;
  organizationType: string;
  address: string;
  size: string;
  additionalInfo: string;
  carNumber: string;
}

export async function saveCustomer(id: string | null, input: CustomerInput, measurements: Measurements, cleared: MeasureKey[]) {
  const ref = id ? doc(db, "users", id) : doc(collection(db, "users"));
  const batch = writeBatch(db);
  const data = { ...input, ...customerMeasures(measurements), updatedAt: serverTimestamp() };
  if (id) batch.update(ref, { ...data, ...Object.fromEntries(cleared.map((key) => [key, deleteField()])) });
  else batch.set(ref, { ...data, email: "", createdAt: serverTimestamp() });
  await batch.commit();
  return ref.id;
}

/** 한 소속의 손님을 모두 컨트리클럽이나 일반으로 옮긴다. */
export async function moveOrganization(customerIds: string[], organizationType: OrganizationType) {
  const batch = writeBatch(db);
  customerIds.forEach((id) => batch.update(doc(db, "users", id), { organizationType, updatedAt: serverTimestamp() }));
  await batch.commit();
}

/** 손님이 아직 없는 모임 이름을 관리자 자신의 문서에 넣거나 뺀다. 저장소와 화면 코드가 공개라 이름을 코드에 적지 않는다. */
export async function keepOrganization(name: string, keep: boolean) {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("로그인이 필요합니다.");
  await setDoc(doc(db, "users", uid), { extraOrganizations: keep ? arrayUnion(name) : arrayRemove(name) }, { merge: true });
}

/** 고객, 주문, 상품, 상담을 파일 하나로 내려받는다. */
export async function downloadBackup() {
  const names = ["users", "orders", "products", "consultations"];
  const snaps = await Promise.all(names.map((name) => getDocs(collection(db, name))));
  const data = Object.fromEntries(names.map((name, i) => [name, snaps[i].docs.map((d) => ({ id: d.id, data: d.data() }))]));
  const now = new Date();
  const json = JSON.stringify({ exportedAt: now.toISOString(), ...data });
  const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `rhythm-backup-${now.toISOString().slice(0, 10)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return names.map((name, i) => ({ name, count: snaps[i].size }));
}

export const deleteOrder = (id: string) => deleteDoc(doc(db, "orders", id));
export const deleteCustomer = (id: string) => deleteDoc(doc(db, "users", id));
export const deleteProduct = (id: string) => deleteDoc(doc(db, "products", id));

export const updateConsultation = (id: string, status: string) =>
  updateDoc(doc(db, "consultations", id), { status, updatedAt: serverTimestamp() });

export interface ProductInput {
  name: string;
  price: number;
  description: string;
  imageUrl: string;
  sizes: string[];
  colors: string[];
  active: boolean;
}

export async function saveProduct(id: string | null, input: ProductInput) {
  if (id) await updateDoc(doc(db, "products", id), { ...input, updatedAt: serverTimestamp() });
  else await addDoc(collection(db, "products"), { ...input, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
}
