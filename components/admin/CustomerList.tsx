import { useMemo, useRef, useState } from "react";
import { groupByInitial, groupByOrganization, NO_ORGANIZATION, organizationType, TYPE_LABEL, UNKNOWN_BRANCH, type Customer, type CustomerGroup, type Order, type OrganizationType } from "../../lib/orders";
import { Button, Chips } from "../ui";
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
}

export default function CustomerList({ customers, grouped, currentId, searching, onMove }: Props) {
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
  ].filter((section) => section.groups.length > 0);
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
        </div>
      ))}
    </div>
  );
}
