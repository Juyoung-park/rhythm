import { NO_ORGANIZATION, sameOrganization } from "../../lib/orders";
import { Field } from "../ui";

const NEW = "__new__";

interface Props {
  /** 이미 있는 소속, 가나다 순 */
  names: string[];
  value: string;
  onChange: (value: string) => void;
  /** 새 소속을 글자로 적는 중인지 */
  adding: boolean;
  onAdding: (adding: boolean) => void;
}

/** 있는 소속은 목록에서 고르고, 없을 때만 새로 적는다. */
export default function OrganizationField({ names, value, onChange, adding, onAdding }: Props) {
  const existing = adding ? sameOrganization(names, value) : undefined;
  return (
    <div className="space-y-3">
      <label className="block">
        <span className="text-lg font-bold">소속</span>
        <select
          className="mt-1 min-h-14 w-full rounded-md border border-edge bg-white px-3 text-xl outline-none focus:border-ink focus:ring-1 focus:ring-ink"
          value={adding ? NEW : value}
          onChange={(e) => {
            onAdding(e.target.value === NEW);
            onChange(e.target.value === NEW ? "" : e.target.value);
          }}
        >
          <option value="">{NO_ORGANIZATION}</option>
          <option value={NEW}>+ 새 소속 추가</option>
          {/* 띄어쓰기가 다르게 저장된 소속도 손대지 않으면 그대로 둔다. */}
          {!adding && value && !names.includes(value) && <option value={value}>{value}</option>}
          {names.map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
      </label>
      {adding && (
        <Field label="새 소속 이름" autoFocus value={value} onChange={(e) => onChange(e.target.value)} placeholder="팀이나 선생님 이름"
          hint={existing && `이미 있는 소속이에요. "${existing}"(으)로 저장돼요.`} />
      )}
    </div>
  );
}
