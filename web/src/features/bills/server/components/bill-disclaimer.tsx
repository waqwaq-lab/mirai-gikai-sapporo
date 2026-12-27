import Link from "next/link";
import { SITE } from "@/config/site";
import { routes } from "@/lib/routes";
import { formatDate } from "@/lib/utils/date";

export function BillDisclaimer({ explained = true }: { explained?: boolean }) {
  return (
    <div className="space-y-3 text-sm leading-relaxed text-mirai-text-note">
      <h2 className="text-base font-bold text-black">掲載内容について</h2>
      <p>
        {explained
          ? "題名と説明は、公式資料をもとにAIを使って書いたものです。"
          : "この議案には、このサイト独自の説明はまだありません。公式の件名と提案理由だけを載せています。"}
        {formatDate(SITE.checkedOn)}
        に確かめた資料によります。正確な内容は公式の議案をご確認ください。
      </p>
      <p>
        市民向けの非公式サイトです。札幌市・札幌市議会が作ったものではありません。
        <Link href={routes.about()} className="underline">
          このサイトについて
        </Link>
      </p>
    </div>
  );
}
