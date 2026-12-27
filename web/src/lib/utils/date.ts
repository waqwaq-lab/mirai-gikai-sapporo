const jstLongDateFormat = new Intl.DateTimeFormat("ja-JP", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "Asia/Tokyo",
});

const jstNumericDateFormat = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
});

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";
  return jstLongDateFormat.format(date);
}

/**
 * 日付をドット区切り形式でフォーマット (例: 2025.10.1)
 * ゼロ埋めなし
 */
export function formatDateWithDots(dateString: string): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";
  return jstNumericDateFormat.format(date).replaceAll("/", ".");
}

/** 「2026年12月」の形 */
export function formatYearMonth(dateString: string): string {
  const [year, month] = dateString.split("-").map(Number);
  return `${year}年${month}月`;
}

/** 「1月18日」の形 */
export function formatMonthDay(dateString: string): string {
  const [, month, day] = dateString.split("-").map(Number);
  return `${month}月${day}日`;
}

/** 日本時間の今日(YYYY-MM-DD) */
export const todayInJapan = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" }).format();

/**
 * 日本時間の現在時刻を返す
 */
export function getJapanTime(): Date {
  return new Date(
    new Date().toLocaleString("en-US", { timeZone: "Asia/Tokyo" })
  );
}
