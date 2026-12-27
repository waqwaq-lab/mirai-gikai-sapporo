import { OFFICIAL } from "@/config/site";
import { getSession, partiesInSession } from "@/data";
import type { Bill } from "@/features/bills/shared/types";

/** 会派ごとの賛否。公式の一覧に書かれるのは「反対」だけなので、残りを賛成とは書かない */
export function VoteSection({ bill }: { bill: Bill }) {
  if (bill.outcome === "report") return null;
  const resultPdf = getSession(bill.session)?.resultPdf ?? OFFICIAL.results;
  const others = partiesInSession(bill.session).filter(
    (party) => !bill.opposed.includes(party)
  );

  return (
    <section>
      <h2 className="mb-4 text-[22px] font-bold">会派の賛否</h2>
      <div className="flex flex-col gap-5 rounded-lg border bg-white p-6">
        {bill.opposed.length === 0 ? (
          <p className="font-bold">反対した会派の記載はありません。</p>
        ) : (
          <>
            <PartyList label="反対した会派" parties={bill.opposed} against />
            <PartyList label="反対の記載がない会派" parties={others} />
          </>
        )}
        {bill.proposers.length > 0 && (
          <PartyList
            label="提出した会派"
            parties={bill.proposers === "全議員" ? ["全議員"] : bill.proposers}
          />
        )}
        <p className="text-sm leading-relaxed text-mirai-text-muted">
          公式の
          <a
            href={resultPdf}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            議決事件一覧表
          </a>
          に、本会議での反対として書かれた会派です。欠席や退席は、この資料からは分かりません。※は、所属する議員の氏名が会派名になっているため、人数で表しています。
        </p>
      </div>
    </section>
  );
}

function PartyList({
  label,
  parties,
  against,
}: {
  label: string;
  parties: string[];
  against?: boolean;
}) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-bold">{label}</h3>
      <ul className="flex flex-wrap gap-2">
        {parties.map((party) => (
          <li
            key={party}
            className={`rounded-full px-3 py-1 text-sm font-medium ${
              against
                ? "bg-stance-against-bg text-stance-against"
                : "bg-mirai-surface-tag"
            }`}
          >
            {party}
          </li>
        ))}
      </ul>
    </div>
  );
}
