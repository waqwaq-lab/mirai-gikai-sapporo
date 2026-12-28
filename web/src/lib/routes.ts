export const routes = {
  home: () => "/",
  /** 議案の一覧と検索 */
  billsList: () => "/bills/",
  /** 絞り込んだ議案の一覧。結果のところまで進む */
  billsWithTag: (tagId: string) => `/bills/?year=all&tag=${tagId}#results`,
  billDetail: (id: string) => `/bills/${id}/`,
  billDetailHard: (id: string) => `/bills/${id}/detailed/`,
  session: (slug: string) => `/sessions/${slug}/`,
  /** 24の課題の一覧。トップの中にある */
  issueList: () => "/#kadai",
  /** 調査の順位表と、課題の説明 */
  issues: () => "/issues/",
  issue: (id: string) => `/issues/${id}/`,
  about: () => "/about/",
  /** いつ何を直したかの記録 */
  updates: () => "/updates/",
} as const;

/** next/image を通さない画像などに、置き場所のフォルダ名を付ける */
export const asset = (path: string) =>
  `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
