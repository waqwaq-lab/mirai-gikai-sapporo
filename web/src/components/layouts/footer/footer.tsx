import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { OFFICIAL, SITE } from "@/config/site";
import { asset, routes } from "@/lib/routes";

const LINKS = [
  { label: "トップ", href: routes.home() },
  { label: "アンケート結果", href: routes.issues() },
  { label: "議案", href: routes.billsList() },
  { label: "このサイトについて", href: routes.about() },
  { label: "更新の記録", href: routes.updates() },
];
const EXTERNAL = [
  { label: "札幌市議会(公式)", href: OFFICIAL.billList },
  { label: "札幌市予算ビュー", href: SITE.budgetView },
  { label: "本家「みらい議会」", href: SITE.upstreamSite },
  { label: "本家のソースコード", href: SITE.upstreamRepo },
  ...(SITE.sourceRepo
    ? [{ label: "このサイトのソースコード", href: SITE.sourceRepo }]
    : []),
];

const ROW_CLASS =
  "border-t border-white/25 py-4 md:flex md:items-baseline md:gap-6";
const ROW_LABEL_CLASS = "text-sm font-bold text-white/80 md:w-20 md:shrink-0";
const LIST_CLASS = "flex flex-wrap gap-x-6 text-sm font-bold";

/** 上に名前と運営者の説明、中にリンク、いちばん下に注意書き。スマホの幅では縦に並べる */
export function Footer() {
  return (
    <footer className="bg-primary-accent text-white">
      <div className="mx-auto max-w-[1000px] px-6 pt-10 pb-8">
        <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-center md:gap-7">
          <p className="flex shrink-0 items-center gap-3 text-lg font-bold">
            <span className="rounded-xl bg-white p-1.5">
              <Image
                src={asset("/img/logo.svg")}
                alt=""
                width={32}
                height={32}
                className="size-8"
              />
            </span>
            {SITE.name}
          </p>
          <p className="border-l-4 border-white/50 pl-4 text-sm leading-loose">
            <strong>
              「{SITE.name}」は、
              <span className="inline-block">
                個人が非公式に運営するサイトです。
              </span>
            </strong>
            <br />
            札幌市・札幌市議会の公式サイトの資料をもとに
            <span className="inline-block">作成しています。</span>
          </p>
        </div>
        <nav aria-label="フッター" className={ROW_CLASS}>
          <p className={ROW_LABEL_CLASS}>サイト内</p>
          <ul className={LIST_CLASS}>
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-block py-1.5 hover:underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className={ROW_CLASS}>
          <p className={ROW_LABEL_CLASS}>関連リンク</p>
          <ul className={LIST_CLASS}>
            {EXTERNAL.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 py-1.5 hover:underline"
                >
                  {link.label}
                  <ArrowUpRight className="size-3.5 shrink-0" aria-hidden />
                  <span className="sr-only">(別のサイトが開きます)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-1 border-t border-white/25 pt-5 text-sm leading-relaxed md:flex-row md:justify-between md:gap-6">
          <p>札幌市・札幌市議会の公式サイトではありません。</p>
          <p>サイト作成者提案はAIをベースに考えたものです。</p>
        </div>
      </div>
    </footer>
  );
}
