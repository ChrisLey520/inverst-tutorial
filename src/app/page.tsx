import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-dvh bg-slate-50 px-6 py-16">
      <div className="mx-auto max-w-3xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            投资理财教程（Web 版）
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            这里把仓库中的 Markdown 教程渲染成网页，支持目录导航与站内跳转。
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/docs/00-%E6%80%BB%E7%9B%AE%E5%BD%95%E4%B8%8E%E5%AD%A6%E4%B9%A0%E8%B7%AF%E5%BE%84"
              className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              从总目录开始
            </Link>
            <Link
              href="/docs"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50"
            >
              打开侧边栏目录
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

