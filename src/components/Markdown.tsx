import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeSlug from "rehype-slug";

import { mapMarkdownLinkToRoute } from "@/lib/docs";

export function Markdown(props: { content: string; currentFilePath: string }) {
  const { content, currentFilePath } = props;

  return (
    <article className="prose prose-slate max-w-none prose-headings:scroll-mt-24 prose-a:underline-offset-4 prose-hr:border-slate-200 prose-pre:rounded-xl prose-pre:bg-slate-950 prose-pre:text-slate-50">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[
          rehypeSlug,
          [
            rehypeAutolinkHeadings,
            {
              behavior: "wrap",
            },
          ],
        ]}
        components={{
          a: ({ href, children, ...rest }) => {
            const mapped =
              typeof href === "string"
                ? mapMarkdownLinkToRoute({ href, currentFilePath })
                : href;

            const external =
              typeof mapped === "string" &&
              /^(https?:)?\/\//i.test(mapped) &&
              !mapped.startsWith("/");

            return (
              <a
                href={mapped}
                {...rest}
                target={external ? "_blank" : rest.target}
                rel={external ? "noreferrer" : rest.rel}
              >
                {children}
              </a>
            );
          },
          blockquote: ({ children, ...rest }) => (
            <blockquote className="rounded-r-xl bg-slate-50/60" {...rest}>
              {children}
            </blockquote>
          ),
          table: ({ children, ...rest }) => (
            <div className="my-6 overflow-x-auto">
              <table {...rest}>{children}</table>
            </div>
          ),
          th: ({ children, ...rest }) => (
            <th className="bg-slate-50 text-slate-900" {...rest}>
              {children}
            </th>
          ),
          pre: ({ children, ...rest }) => (
            <pre className="shadow-sm" {...rest}>
              {children}
            </pre>
          ),
          code: ({ className, children, ...rest }) => {
            const isBlock = typeof className === "string" && className.startsWith("language-");
            if (!isBlock) {
              return (
                <code
                  className="rounded bg-slate-100 px-1 py-0.5 text-[0.9em] text-slate-800"
                  {...rest}
                >
                  {children}
                </code>
              );
            }
            return (
              <code className={className} {...rest}>
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </article>
  );
}

