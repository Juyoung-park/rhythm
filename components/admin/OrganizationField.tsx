import { NO_ORGANIZATION, sameOrganization, TYPE_LABEL, UNKNOWN_BRANCH, type OrganizationType } from "../../lib/orders";
import { Chips, Field } from "../ui";

const NEW = "__new__";
const KIND: Record<OrganizationType, string> = { country: "지부", general: "모임" };
const TYPES = Object.keys(TYPE_LABEL) as OrganizationType[];

interface Props {
  /** 이미 있는 소속, 묶음마다 가나다 순 */
  names: Record<OrganizationType, string[]>;
  type: OrganizationType | "";
  value: string;
  /** 새 소속을 글자로 적는 중인지 */
  adding: boolean;
  onChange: (next: { type: OrganizationType | ""; value: string; adding: boolean }) => void;
}

/** 컨트리클럽인지 일반인지 먼저 고르고, 그 안에서 지부나 모임을 고른다. 없을 때만 새로 적는다. */
export default function OrganizationField({ names, type, value, adding, onChange }: Props) {
  const kind = type && KIND[type];
  const existing = adding ? sameOrganization([...names.country, ...names.general], value) : undefined;
  const options = type ? names[type].filter((name) => name !== UNKNOWN_BRANCH) : [];
  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-lg font-bold">소속</h3>
        <Chips
          label="소속 종류" options={[...TYPES.map((key) => TYPE_LABEL[key]), NO_ORGANIZATION]} value={type ? TYPE_LABEL[type] : NO_ORGANIZATION}
          onPick={(label) => {
            const next = TYPES.find((key) => TYPE_LABEL[key] === label) ?? "";
            if (next !== type) onChange({ type: next, value: "", adding: false });
          }}
        />
      </div>
      {type && (
        <label className="block">
          <span className="text-lg font-bold">{kind}</span>
          <select
            className="mt-1 min-h-14 w-full rounded-md border border-edge bg-white px-3 text-xl outline-none focus:border-ink focus:ring-1 focus:ring-ink"
            value={adding ? NEW : value}
            onChange={(e) => onChange({ type, value: e.target.value === NEW ? "" : e.target.value, adding: e.target.value === NEW })}
          >
            <option value="">{type === "country" ? "지부를" : "모임을"} 골라주세요</option>
            <option value={NEW}>+ 새 {kind} 추가</option>
            {type === "country" && <option value={UNKNOWN_BRANCH}>지부 모름</option>}
            {/* 띄어쓰기가 다르게 저장된 소속도 손대지 않으면 그대로 둔다. */}
            {!adding && value && value !== UNKNOWN_BRANCH && !options.includes(value) && <option value={value}>{value}</option>}
            {options.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </label>
      )}
      {type && adding && (
        <Field label={`새 ${kind} 이름`} autoFocus value={value} onChange={(e) => onChange({ type, value: e.target.value, adding })}
          placeholder={type === "country" ? "예: 인천지부" : "팀이나 선생님 이름"}
          hint={existing && `이미 있는 소속이에요. "${existing}"(으)로 저장돼요.`} />
      )}
    </div>
  );
}
