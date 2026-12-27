import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layouts/container";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { UPDATES } from "@/config/updates";
import { routes } from "@/lib/routes";
import { formatDate } from "@/lib/utils/date";

export const metadata: Metadata = {
  title: "更新の記録",
  description: "このサイトで、いつ、何を直したかの記録です。",
};

export default function UpdatesPage() {
  return (
    <Container className="pt-28 pb-14 leading-relaxed md:pt-8">
      <Breadcrumb
        items={[
          { label: "トップ", href: routes.home() },
          { label: "更新の記録" },
        ]}
      />
      <h1 className="mt-4 mb-4 text-3xl font-bold">更新の記録</h1>
      <p className="mb-8">
        月に1回をめどに、市議会の議案や会期、市の計画、意見募集などの公式資料を確かめ、変わったところを直します。変更がなかった月も、ここに書きます。
      </p>
      <ol className="space-y-4">
        {UPDATES.map((update) => (
          <li
            key={`${update.on}${update.title}`}
            className="rounded-2xl border border-mirai-border bg-white p-5"
          >
            <time
              dateTime={update.on}
              className="text-sm text-mirai-text-secondary"
            >
              {formatDate(update.on)}
            </time>
            <h2 className="mt-1 mb-2 text-lg font-bold">{update.title}</h2>
            <ul className="list-disc space-y-1 pl-6">
              {update.items.map(({ text, href }) => (
                <li key={text}>
                  {href ? (
                    <Link href={href} className="text-primary-accent underline">
                      {text}
                    </Link>
                  ) : (
                    text
                  )}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </Container>
  );
}
