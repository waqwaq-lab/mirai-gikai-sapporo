"use client";

import Link from "next/link";
import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import type { BillListItem } from "@/features/bills/shared/types";
import { routes } from "@/lib/routes";

type MenuBill = Pick<BillListItem, "id" | "no" | "title">;

const OPEN_DELAY = 120;
const CLOSE_DELAY = 220;
const MIN_HEIGHT = 200;

/**
 * テーマのボタンに付ける小窓。マウスを乗せると、該当する議案の題名を全部並べる。
 *
 * 小窓の幅と左右の位置は、外側の `relative` を付けた要素にそろえる。
 * タッチでは開かず、ボタン本来の動き(絞り込み)のままにする。
 * キーボードでは、ボタンの上で下矢印を押すと開き、Esc で閉じる。
 */
export function ThemeMenu({
  label,
  bills,
  className,
  children,
}: {
  label: string;
  className?: string;
  bills: MenuBill[];
  children: ReactNode;
}) {
  const wrapper = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const focusFirst = useRef(false);
  const [place, setPlace] = useState<{
    top?: number;
    bottom?: number;
    maxHeight: number;
  } | null>(null);
  const isOpen = place !== null;

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!isOpen || !focusFirst.current) return;
    focusFirst.current = false;
    wrapper.current?.querySelector<HTMLElement>("[data-menu] a")?.focus();
  }, [isOpen]);

  const open = () => {
    const el = wrapper.current;
    const parent = el?.offsetParent;
    if (!el || !parent || bills.length === 0) return;
    const rect = el.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom - 16;
    // 上は固定ヘッダーの高さ(約90px)を除いて考える
    const above = rect.top - 96;
    if (below < MIN_HEIGHT && above > below) {
      setPlace({
        bottom: parent.clientHeight - el.offsetTop,
        maxHeight: Math.max(above, MIN_HEIGHT),
      });
    } else {
      setPlace({
        top: el.offsetTop + el.offsetHeight,
        maxHeight: Math.max(below, MIN_HEIGHT),
      });
    }
  };
  const close = () => {
    clearTimeout(timer.current);
    setPlace(null);
  };

  const onPointerEnter = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    clearTimeout(timer.current);
    if (!isOpen) timer.current = setTimeout(open, OPEN_DELAY);
  };
  const onPointerLeave = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPlace(null), CLOSE_DELAY);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape" && isOpen) {
      wrapper.current?.querySelector<HTMLElement>("a, button")?.focus();
      close();
    } else if (event.key === "ArrowDown" && !isOpen) {
      event.preventDefault();
      focusFirst.current = true;
      open();
    }
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: 操作の本体は中のボタンとリンク
    <div
      ref={wrapper}
      className={className}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onKeyDown={onKeyDown}
      onClick={close}
      onBlur={(event) => {
        if (isOpen && !event.currentTarget.contains(event.relatedTarget)) {
          close();
        }
      }}
    >
      {children}
      {place && (
        <div
          data-menu
          className="absolute inset-x-0 z-30 flex flex-col py-1.5"
          style={place}
        >
          <section
            aria-label={`${label}の議案`}
            className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-primary bg-white shadow-xl"
          >
            <p className="shrink-0 border-b border-mirai-border bg-mirai-brand-mint px-4 py-2 text-sm font-bold">
              {label}の議案 {bills.length}件
            </p>
            <ul className="min-h-0 overflow-y-auto overscroll-contain py-1">
              {bills.map((bill) => (
                <li key={bill.id}>
                  <Link
                    href={routes.billDetail(bill.id)}
                    prefetch={false}
                    className="flex flex-col gap-0.5 px-4 py-2 hover:bg-mirai-surface focus-visible:-outline-offset-2 sm:flex-row sm:gap-3"
                  >
                    <span className="shrink-0 text-xs leading-6 text-mirai-text-muted sm:w-52">
                      {bill.no}
                    </span>
                    <span className="text-sm leading-6 font-medium">
                      {bill.title}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
