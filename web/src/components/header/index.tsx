import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/config/site";
import { asset, routes } from "@/lib/routes";

const NAV = [
  { label: "暮らしの24の課題", href: routes.issueList() },
  { label: "アンケート結果", href: routes.issues() },
];

const ITEM_CLASS =
  "flex h-10 items-center rounded-full px-2 text-sm font-bold whitespace-nowrap hover:bg-muted max-[395px]:px-1 max-[395px]:text-[13px] max-[360px]:text-[12px] md:h-11 md:px-4";

/** スマホの幅では、サイト名とメニューを2段に分ける */
export function Header() {
  return (
    <header className="fixed top-2 right-0 left-0 z-40 mx-auto max-w-[1100px] px-3 md:top-4">
      <div className="flex flex-col rounded-2xl bg-white px-2 pt-2 shadow-sm sm:h-16 sm:flex-row sm:items-center sm:justify-between sm:gap-2 sm:py-0 md:px-6">
        <Link
          href={routes.home()}
          className="flex items-center gap-2 self-start px-2 sm:self-auto sm:px-0"
        >
          <Image
            src={asset("/img/logo.svg")}
            alt=""
            width={36}
            height={36}
            className="size-8 md:size-9"
          />
          <span className="text-base leading-tight font-bold whitespace-nowrap sm:text-[13px] md:text-lg">
            {SITE.name.split("＠")[0]}
            <span className="text-primary-accent sm:block md:inline">
              ＠{SITE.name.split("＠")[1]}
            </span>
          </span>
        </Link>
        <nav
          aria-label="メインメニュー"
          className="flex justify-between sm:justify-end md:gap-1"
        >
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className={ITEM_CLASS}>
              {item.label}
            </Link>
          ))}
          <a
            href={SITE.budgetView}
            target="_blank"
            rel="noopener noreferrer"
            className={ITEM_CLASS}
          >
            予算ビュー
            <ArrowUpRight className="size-3.5 shrink-0" aria-hidden />
            <span className="sr-only">(別のサイトが開きます)</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
