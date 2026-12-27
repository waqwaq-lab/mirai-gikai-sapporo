import { tagsOf, toListItem } from "@/data";
import { BillSearchCard } from "@/features/bills/client/components/bill-list/bill-search-card";
import type { Bill } from "@/features/bills/shared/types";

export function BillCardList({ bills }: { bills: Bill[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {bills.map((bill) => (
        <li key={bill.id}>
          <BillSearchCard bill={toListItem(bill)} tags={tagsOf(bill.tags)} />
        </li>
      ))}
    </ul>
  );
}
