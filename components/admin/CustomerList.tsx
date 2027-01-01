import { useMemo, useRef, useState } from "react";
import { groupByInitial, groupByOrganization, NO_ORGANIZATION, organizationType, sameOrganization, TYPE_LABEL, UNKNOWN_BRANCH, type Customer, type CustomerGroup, type Order, type OrganizationType } from "../../lib/orders";
import { Button, Chips, Field } from "../ui";
import CustomerRow from "./CustomerRow";

const PAGE = 30;
const VIEWS = ["최근 주문", "가나다", "소속별"] as const;
type View = (typeof VIEWS)[number];
const STORE = "customer-list-view";

// 마지막에 고른 보기를 이 기기에 기억한다. 저장이 막힌 브라우저에서는 처음 보기로 연다.
function savedView(): View {
  try {
    return VIEWS.find((view) => view === localStorage.getItem(STORE)) ?? VIEWS[0];
  } catch {
    return VIEWS[0];
  }
}

interface Props {
  /** 최근 주문한 순서로 정렬된 손님 */
  customers: Customer[];
  grouped: Map<string, Order[]>;
  currentId: string;
  searching: boolean;
  onMove: (group: CustomerGroup, type: OrganizationType) => void;
  /** 이미 고를 수 있는 소속 이름 */
  names: Record<OrganizationType, string[]>;
  /** 미리 넣어 두었지만 아직 손님이 없는 모임 */
  unused: string[];
  onKeep: (name: string, keep: boolean) => Promise<boolean>;
}

export default function CustomerList({ customers, grouped, currentId, searching, onMove, names, unused, onKeep }: Props) {
  const [view, setView] = useState<View>(savedView);
  const [limit, setLimit] = useState(PAGE);
  const [opened, setOpened] = useState<string[]>([]);
  const root = useRef<HTMLDivElement>(null);

  const groups = useMemo(
    () => (view === "가나다" ? groupByInitial(customers) : view === "소속별" ? groupByOrganization(customers) : []),
    [customers, view],
  );
  const named = groups.filter((group) => group.label !== NO_ORGANIZATION);
  const sections: { title: string; type?: OrganizationType; groups: CustomerGroup[] }[] = [
    ...(["country", "general"] as const).map((type) => ({ title: TYPE_LABEL[type], type, groups: named.filter((group) => organizationType(group) === type) })),
    { title: "", groups: groups.filter((group) => group.label === NO_ORGANIZATION) },
  ].filter((section) => section.groups.length > 0 || (section.title === TYPE_LABEL.general && !searching));
  const rows = (list: Customer[]) => (
    <ul className="border-t border-line">
      {list.map((c) => <li key={c.id}><CustomerRow customer={c} last={grouped.get(c.id)?.[0]} current={c.id === currentId} /></li>)}
    </ul>
  );
  const pick = (next: string) => {
    setView(next as View);
    setLimit(PAGE);
    try {
      localStorage.setItem(STORE, next);
    } catch {
      // 기억하지 못해도 보기는 바뀐다.
    }
  };

  return (
    <div ref={root} className="space-y-4">
      <Chips label="손님 보는 순서" options={[...VIEWS]} value={view} onPick={pick} />
      <p className="text-base text-muted">
        {searching ? "찾은 손님" : "손님"} {customers.length}명{view === "소속별" && ` · 소속 ${named.length}곳`}
      </p>

      {view === "최근 주문" && (
        <>
          {rows(customers.slice(0, limit))}
          {customers.length > limit && <Button kind="outline" className="w-full" onClick={() => setLimit(limit + PAGE)}>더 보기</Button>}
        </>
      )}

      {view === "가나다" && (
        <>
          {groups.length > 1 && (
            <nav aria-label="초성으로 이동" className="flex flex-wrap gap-2">
              {groups.map(({ label }) => (
                <button
                  key={label} type="button"
                  onClick={() => root.current?.querySelector(`[data-initial="${label}"]`)?.scrollIntoView()}
                  className="min-h-12 min-w-12 rounded-md border border-edge bg-white px-2 text-lg font-bold active:bg-surface"
                >
                  {label}
                </button>
              ))}
            </nav>
          )}
          {groups.map((group) => (
            <section key={group.label} data-initial={group.label} className="scroll-mt-24">
              <h2 className="mb-2 border-b border-ink pb-1 font-display text-xl font-semibold">{group.label} <span className="text-base font-normal text-muted">{group.customers.length}명</span></h2>
              {rows(group.customers)}
            </section>
          ))}
        </>
      )}

      {view === "소속별" && sections.map((section) => (
        <div key={section.title}>
          {section.title && (
            <h2 className="border-b border-ink pb-1 pt-3 text-lg font-bold text-brand">
              {section.title} <span className="text-base font-normal text-muted">{section.groups.length}곳</span>
            </h2>
          )}
          {section.groups.map((group) => {
            const open = searching || opened.includes(group.label);
            const other = section.type === "country" ? "general" : "country";
            return (
              <section key={group.label}>
                <h3>
                  <button
                    type="button" aria-expanded={open} disabled={searching}
                    onClick={() => setOpened(open ? opened.filter((label) => label !== group.label) : [...opened, group.label])}
                    className={`flex min-h-14 w-full items-center justify-between gap-3 border-b px-2 py-3 text-left ${open ? "border-ink bg-surface" : "border-line"}`}
                  >
                    <span className="font-display text-xl font-semibold">{group.label === UNKNOWN_BRANCH ? "지부 모름" : group.label}</span>
                    <span className="flex shrink-0 items-center gap-3 text-lg text-muted">
                      {group.customers.length}명
                      {!searching && (
                        <svg aria-hidden="true" viewBox="0 0 20 20" className={`h-5 w-5 ${open ? "rotate-180" : ""}`}><path d="m4 7 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
                      )}
                    </span>
                  </button>
                </h3>
                {open && rows(group.customers)}
                {open && !searching && section.type && (
                  <Button kind="plain" className="!px-2" onClick={() => onMove(group, other)}>이 소속을 {TYPE_LABEL[other]}으로 옮기기</Button>
                )}
              </section>
            );
          })}
          {section.type === "general" && !searching && <EmptyGroups names={names} unused={unused} onKeep={onKeep} />}
        </div>
      ))}
    </div>
  );
}

/** 손님이 아직 없는 모임. 미리 넣어 두면 새 손님 화면에서 바로 고를 수 있다. */
function EmptyGroups({ names, unused, onKeep }: Pick<Props, "names" | "unused" | "onKeep">) {
  const [name, setName] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const typed = name?.trim() ?? "";
  const existing = typed && sameOrganization([...names.country, ...names.general], typed);
  const run = async (target: string, keep: boolean) => {
    setSaving(true);
    if (await onKeep(target, keep) && keep) setName(null);
    setSaving(false);
  };
  return (
    <>
      {unused.map((label) => (
        <div key={label} className="flex min-h-14 items-center justify-between gap-3 border-b border-line px-2">
          <span className="min-w-0 break-words font-display text-xl font-semibold">{label}</span>
          <span className="flex shrink-0 items-center gap-1 text-lg text-muted">
            0명 <Button kind="plain" className="!px-2" disabled={saving} aria-label={`${label} 목록에서 빼기`} onClick={() => run(label, false)}>빼기</Button>
          </span>
        </div>
      ))}
      {name === null ? <Button kind="plain" className="!px-2" onClick={() => setName("")}>+ 모임 이름 미리 넣기</Button> : (
        <div className="space-y-3 py-4">
          <Field label="모임 이름" autoFocus value={name} onChange={(e) => setName(e.target.value)} hint={existing ? `이미 있는 소속이에요: ${existing}` : undefined} />
          <div className="flex gap-3">
            <Button className="flex-1" disabled={!typed || !!existing || saving} onClick={() => run(typed, true)}>넣기</Button>
            <Button kind="outline" className="flex-1" disabled={saving} onClick={() => setName(null)}>그만두기</Button>
          </div>
        </div>
      )}
    </>
  );
}
