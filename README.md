# 신나리 아뜰리에

수제작 라인댄스복을 소개하고 주문을 관리하는 사이트입니다. Next.js(pages router), Firebase(Auth, Firestore), Tailwind CSS로 만들었고 Vercel에 배포합니다.

## 화면

| 주소 | 내용 |
| --- | --- |
| `/` `/products` `/order/[productId]` | 소개, 상품 목록, 온라인 주문 |
| `/login` `/my-info` `/body-measurements` | 로그인, 내 정보와 주문 내역, 치수 재는 법 |
| `/consultation` | 상담 신청 |
| `/admin` | 관리자 홈: 손님 찾기, 할 일, 만들 옷 |
| `/admin/customers` | 주문 받기: 최근 주문·가나다·소속별 손님 목록, 몸 그림 위의 치수, 옷 그림으로 고르는 지난 주문, 다시 주문, 손님 정보 |
| `/admin/orders` | 주문 현황: 상태별 목록, 제작·전달·입금 표시 |
| `/admin/products` | 상품 올리기, 고치기, 숨기기 |
| `/admin/more` `/admin/consultations` `/admin/change-password` | 백업, 상담 문의, 비밀번호 변경 |

관리자 페이지는 모두 `components/admin/AdminShell.tsx`의 틀(로그인 확인, 자료, 메뉴, 알림)과 `AdminPage`(제목, 여백)를 씁니다.

손님 페이지는 `components/site/SiteShell.tsx`를, 버튼·입력칸은 양쪽 모두 `components/ui.tsx`를 씁니다. 색과 글꼴은 `tailwind.config.js`와 `pages/_app.tsx`에 있습니다.

가게 이름을 바꿀 때는 `lib/brand.ts` 한 곳만 고치면 모든 화면에 반영됩니다.

관리자 비밀번호와 손님 정보는 저장소에 적지 않습니다.

## 개발

```bash
npm install
npm run dev     # http://localhost:3000, 운영 데이터베이스에 연결되므로 주의
npm run lint
npm test
npm run build
```

운영 데이터를 건드리지 않고 시험하려면 Firebase 에뮬레이터(Java 필요)를 씁니다.

```bash
npx firebase-tools emulators:start --project rhythmdancewear-a88d4
NEXT_PUBLIC_FIREBASE_EMULATOR=1 npm run dev
```

## 데이터

- `firestore.rules`는 Firebase 콘솔에 게시된 보안 규칙의 사본입니다. 파일을 고쳐도 자동으로 게시되지 않습니다.
- 주문마다 그때의 치수를 `measurements`에 저장합니다. 이 항목이 없는 옛 주문은 메모(`specialRequests`)에 치수가 적힌 경우가 많습니다.
- 실제 주문일은 `orderDate`이고, `createdAt`은 입력한 날입니다.
- 옷 그림의 종류와 색은 주문에 적힌 옷 이름과 색상에서 `lib/garment.ts`가 찾습니다. 모르는 이름이나 색은 회색 기본 그림으로 나옵니다.
- 주문서의 완료 요청일은 `dueDate`, 출고일은 `shippedDate`, 주문 당시 소속은 `customerOrganization`에 저장합니다.
- 손님이 아직 없는 모임 이름은 관리자 자신의 `users` 문서에 `extraOrganizations`로 저장합니다. 그 문서에 손님 정보가 없으면 손님 목록에 나오지 않습니다.
- 홈 화면에 설치하는 앱의 이름과 아이콘은 `public/admin.webmanifest`에 있고, 관리자 화면에서만 설치됩니다.
- 주문 상태는 `lib/orders.ts`의 `normalizeStatus`로 읽습니다.

`main`에 병합하면 Vercel이 운영 사이트에 배포합니다.
