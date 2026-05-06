import type { ReactNode } from "react";

import { Sidebar } from "@/components/Sidebar";
import { getDocsTree } from "@/lib/docs";

export const runtime = "nodejs";

export default async function DocsLayout(props: { children: ReactNode }) {
  const { children } = props;
  const tree = await getDocsTree();

  return (
    <div className="grid min-h-dvh grid-cols-1 bg-slate-50 md:grid-cols-[320px_1fr]">
      <div className="hidden md:block">
        <Sidebar tree={tree} />
      </div>
      <div className="h-dvh min-w-0 overflow-y-auto">{children}</div>
    </div>
  );
}

