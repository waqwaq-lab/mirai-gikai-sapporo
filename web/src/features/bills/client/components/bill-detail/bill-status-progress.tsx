import type { Bill } from "@/features/bills/shared/types";
import { formatDateWithDots } from "@/lib/utils/date";
import { getOutcomeLabel } from "../bill-list/bill-status-badge";

type Step = { label: string; date: string | null; note?: string };

function getSteps(bill: Bill): Step[] {
  const steps: Step[] = [{ label: "提出", date: bill.submitted }];
  if (bill.committees.length > 0) {
    steps.push({
      label: "委員会で審査",
      date: bill.committeeDate,
      note: bill.committees.join("、"),
    });
  }
  if (bill.outcome !== "report") {
    steps.push({
      label: `本会議で${getOutcomeLabel(bill)}`,
      date: bill.decided,
    });
  }
  return steps;
}

/** 本家の「審議のステータス」を、市議会(一院制)の流れに合わせたもの */
export function BillStatusProgress({ bill }: { bill: Bill }) {
  const steps = getSteps(bill);
  return (
    <section>
      <h2 className="mb-4 text-[22px] font-bold">審議の流れ</h2>
      <div className="rounded-lg border bg-white p-6">
        <ol className="relative flex justify-around">
          {steps.length > 1 && (
            <div
              className="absolute top-[7px] h-0.5 bg-primary"
              style={{
                left: `${50 / steps.length}%`,
                right: `${50 / steps.length}%`,
              }}
              aria-hidden
            />
          )}
          {steps.map((step) => (
            <li
              key={step.label}
              className="relative flex flex-1 flex-col items-center px-1 text-center"
            >
              <span className="size-4 rounded-full bg-primary" aria-hidden />
              <span className="mt-2 text-sm font-bold">{step.label}</span>
              {step.date && (
                <time className="text-xs text-mirai-text-muted">
                  {formatDateWithDots(step.date)}
                </time>
              )}
              {step.note && (
                <span className="mt-1 text-xs leading-relaxed text-mirai-text-secondary">
                  {step.note}
                </span>
              )}
            </li>
          ))}
        </ol>
        {bill.outcome === "report" && (
          <p className="mt-5 text-center text-sm text-mirai-text-secondary">
            報告なので、賛成・反対を決める議決はありません。
          </p>
        )}
        {bill.outcome === "answered" && (
          <p className="mt-5 text-center text-sm text-mirai-text-secondary">
            議会の答え:「{bill.result}」
          </p>
        )}
      </div>
    </section>
  );
}
