/** 「AI・サイト作成者の案」の断り書き。課題のページの最初に出す */
export function ProposalNote() {
  return (
    // パソコンの幅では1行に収める。palt で、かぎかっこや点の前後のすき間を詰める
    <p className="mt-4 rounded-lg border border-stance-neutral bg-stance-neutral-badge-bg px-5 py-3 text-sm [font-feature-settings:'palt'] md:px-2.5 md:text-center">
      「AI・サイト作成者の案」表示部分は提案であり、市や市議会の見解ではなく、効果を確かめたものでもありません。
    </p>
  );
}
