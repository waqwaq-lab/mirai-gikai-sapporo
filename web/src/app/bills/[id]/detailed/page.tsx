import type { Metadata } from "next";
import { bills, getBill, hasDetailedPage } from "@/data";
import { BillDetailPage } from "@/features/bills/server/components/bill-detail-page";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () =>
  bills.filter(hasDetailedPage).map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const bill = getBill((await params).id);
  return {
    title: `${bill?.title}(詳しい説明)`,
    description: bill?.summary ?? undefined,
  };
}

export default async function Page({ params }: Props) {
  return <BillDetailPage id={(await params).id} level="hard" />;
}
