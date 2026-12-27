import Link from "next/link";
import { RubySafeLineClamp } from "@/components/ruby-safe-line-clamp";
import { Card } from "@/components/ui/card";
import type {
  BillListItem,
  BillTag as Tag,
} from "@/features/bills/shared/types";
import { routes } from "@/lib/routes";
import { formatDateWithDots } from "@/lib/utils/date";
import { BillStatusBadge, SplitVoteBadge } from "./bill-status-badge";
import { BillTag } from "./bill-tag";

export function BillSearchCard({
  bill,
  tags,
}: {
  bill: BillListItem;
  tags: Tag[];
}) {
  return (
    <Card className="overflow-hidden border border-black py-0 shadow-none transition-colors hover:bg-muted/50">
      <Link
        href={routes.billDetail(bill.id)}
        className="flex flex-col gap-2 p-4"
      >
        <h3 className="text-base font-bold leading-relaxed">{bill.title}</h3>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <div className="flex gap-1.5">
            <BillStatusBadge bill={bill} />
            {bill.split && <SplitVoteBadge />}
          </div>
          <span className="text-xs font-medium text-mirai-text-muted">
            {bill.no}
            {bill.submitted && `・${formatDateWithDots(bill.submitted)} 提出`}
          </span>
        </div>
        {!bill.explained && (
          <p className="text-xs font-bold text-mirai-text-muted">
            解説は準備中
          </p>
        )}
        <RubySafeLineClamp
          text={bill.summary}
          lineClamp={3}
          className="text-sm leading-relaxed text-mirai-text-secondary"
        />
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <BillTag key={tag.id} tag={tag} />
          ))}
        </div>
      </Link>
    </Card>
  );
}
