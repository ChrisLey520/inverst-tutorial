import Link from "next/link";
import { redirect } from "next/navigation";

import { getDocsTree } from "@/lib/docs";

export const runtime = "nodejs";

export default async function DocsIndexPage() {
  const tree = await getDocsTree();
  const preferred = tree.children.find(
    (c) => !("isDirectory" in c) && c.slug.join("/") === "00-总目录与学习路径",
  );
  if (preferred) {
    redirect(`/docs/${preferred.slug.map((s) => encodeURIComponent(s)).join("/")}`);
  }

  return (
    <main className="px-6 py-10">
      <div className="mx-auto max-w-3xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-xl font-semibold text-slate-900">教程目录</h1>
          <p className="mt-2 text-sm text-slate-600">
            请从侧边栏选择一篇文章开始阅读。
          </p>
          <div className="mt-6">
            <Link
              href="/"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50"
            >
              回到首页
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

