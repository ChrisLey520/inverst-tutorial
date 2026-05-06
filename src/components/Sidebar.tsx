"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import type { DocDir, DocRef, DocTree } from "@/lib/docs";

function isDir(node: DocDir | DocRef): node is DocDir {
  return (node as DocDir).isDirectory === true;
}

function joinSlug(slug: string[]) {
  return slug.join("/");
}

function encodeSlugPath(slug: string[]) {
  return slug.map((s) => encodeURIComponent(s)).join("/");
}

function NavNode(props: { node: DocDir | DocRef; pathname: string; depth: number }) {
  const { node, pathname, depth } = props;

  if (isDir(node)) {
    return (
      <div className="mt-3">
        <div
          className="text-xs font-semibold text-slate-500"
          style={{ paddingLeft: depth * 12 }}
        >
          {node.title}
        </div>
        <div className="mt-2 space-y-1">
          {node.children.map((c) => (
            <NavNode key={joinSlug(c.slug)} node={c} pathname={pathname} depth={depth + 1} />
          ))}
        </div>
      </div>
    );
  }

  const href = `/docs/${encodeSlugPath(node.slug)}`;
  const active = pathname === href;

  return (
    <Link
      href={href}
      className={[
        "block rounded-lg px-2 py-1.5 text-sm transition",
        active
          ? "bg-slate-900 text-white"
          : "text-slate-700 hover:bg-slate-100 hover:text-slate-900",
      ].join(" ")}
      style={{ marginLeft: depth * 12 }}
    >
      {node.title}
    </Link>
  );
}

export function Sidebar(props: { tree: DocTree }) {
  const pathname = usePathname();
  const { tree } = props;

  return (
    <aside className="h-dvh w-full overflow-y-auto border-r border-slate-200 bg-white">
      <div className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur">
        <div className="text-sm font-semibold text-slate-900">投资理财教程</div>
        <div className="mt-1 text-xs text-slate-500">Markdown → Web</div>
      </div>

      <nav className="px-3 py-4">
        <Link
          href="/"
          className={[
            "mb-3 block rounded-lg px-2 py-1.5 text-sm transition",
            pathname === "/"
              ? "bg-slate-900 text-white"
              : "text-slate-700 hover:bg-slate-100 hover:text-slate-900",
          ].join(" ")}
        >
          首页
        </Link>

        {tree.children.map((c) => (
          <NavNode key={joinSlug(c.slug)} node={c} pathname={pathname} depth={0} />
        ))}
      </nav>
    </aside>
  );
}

