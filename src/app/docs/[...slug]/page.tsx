import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Markdown } from "@/components/Markdown";
import { loadDocBySlug } from "@/lib/docs";

export const runtime = "nodejs";

function decodeSegments(segments: string[]) {
  return segments.map((s) => {
    try {
      return decodeURIComponent(s);
    } catch {
      return s;
    }
  });
}

export async function generateMetadata(props: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const decoded = decodeSegments(slug);

  try {
    const doc = await loadDocBySlug(decoded);
    return {
      title: doc.title,
    };
  } catch {
    return {
      title: "未找到",
    };
  }
}

export default async function DocPage(props: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await props.params;
  const decoded = decodeSegments(slug);

  try {
    const doc = await loadDocBySlug(decoded);

    return (
      <main className="px-6 py-10">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <Link
              href="/docs/00-%E6%80%BB%E7%9B%AE%E5%BD%95%E4%B8%8E%E5%AD%A6%E4%B9%A0%E8%B7%AF%E5%BE%84"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50"
            >
              回到总目录
            </Link>
            <Link
              href="/"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50"
            >
              首页
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              {doc.title}
            </h1>
            <div className="mt-6">
              <Markdown content={doc.content} currentFilePath={doc.filePath} />
            </div>
          </div>
        </div>
      </main>
    );
  } catch {
    notFound();
  }
}

