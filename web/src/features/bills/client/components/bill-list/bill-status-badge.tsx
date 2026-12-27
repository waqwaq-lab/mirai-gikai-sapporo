import { Badge } from "@/components/ui/badge";
import type { Bill } from "@/features/bills/shared/types";

const VARIANT = {
  passed: "default",
  rejected: "destructive",
  answered: "light",
  report: "muted",
} as const;

export function getOutcomeLabel(bill: Pick<Bill, "outcome" | "result">) {
  if (bill.outcome === "report") return "報告";
  if (bill.outcome === "answered") return "意見を答申";
  if (bill.result.startsWith("剰余金")) return "可決・認定";
  return bill.result;
}

export function BillStatusBadge({
  bill,
}: {
  bill: Pick<Bill, "outcome" | "result">;
}) {
  return <Badge variant={VARIANT[bill.outcome]}>{getOutcomeLabel(bill)}</Badge>;
}

export function SplitVoteBadge() {
  return (
    <Badge
      variant="outline"
      className="border-stance-neutral text-stance-neutral"
    >
      意見が分かれた
    </Badge>
  );
}
