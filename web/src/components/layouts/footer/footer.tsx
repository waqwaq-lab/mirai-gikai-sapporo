import Link from "next/link";
import { OFFICIAL, SITE } from "@/config/site";
import { routes } from "@/lib/routes";

const LINKS = [
  { label: "トップ", href: routes.home() },
  { label: "暮らしの24の課題", href: routes.issueList() },
  { label: "アンケート結果", href: routes.issues() },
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

export function Footer() {
  return (
    <footer className="bg-mirai-gradient text-slate-900">
      <div className="mx-auto flex max-w-[560px] flex-col items-center gap-6 px-6 py-14 text-center">
        <p className="text-lg font-bold">{SITE.name}</p>
        <nav
          aria-label="フッター"
          className="flex flex-wrap justify-center gap-x-5 gap-y-3 text-sm font-bold"
        >
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="hover:underline">
              {link.label}
            </Link>
          ))}
        </nav>
        <ul className="flex flex-wrap justify-center gap-x-4 gap-y-3 text-sm font-medium">
          {EXTERNAL.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="text-sm leading-relaxed">
          これは政党チームみらいが運営しているものではありません。
          <br />
          札幌市・札幌市議会の公式サイトでもありません。
        </p>
      </div>
    </footer>
  );
}
