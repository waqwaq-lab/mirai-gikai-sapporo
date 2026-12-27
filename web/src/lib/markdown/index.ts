import { toJsxRuntime } from "hast-util-to-jsx-runtime";
import { Fragment, type ReactElement } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import rehypeSanitize from "rehype-sanitize";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { rehypeExternalLinks } from "./rehype-external-links";
import { rehypeWrapSections } from "./rehype-wrap-sections";

/** 解説文(Markdown)を画面の部品に変える */
export async function parseMarkdown(markdown: string): Promise<ReactElement> {
  const processor = unified()
    .use(remarkParse)
    .use(remarkRehype)
    .use(rehypeWrapSections)
    .use(rehypeSanitize)
    .use(rehypeExternalLinks);
  const hast = await processor.run(processor.parse(markdown));
  return toJsxRuntime(hast, { Fragment, jsx, jsxs });
}
