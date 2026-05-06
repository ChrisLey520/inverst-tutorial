import fs from "node:fs/promises";
import path from "node:path";

import matter from "gray-matter";

export type DocRef = {
  title: string;
  slug: string[];
  filePath: string;
  isDirectory?: false;
};

export type DocDir = {
  title: string;
  slug: string[];
  isDirectory: true;
  children: Array<DocDir | DocRef>;
};

export type DocTree = DocDir;

export type LoadedDoc = {
  title: string;
  slug: string[];
  filePath: string;
  content: string;
};

const PROJECT_ROOT = process.cwd();
const TUTORIAL_ROOT = path.join(PROJECT_ROOT, "投资理财教程");
const OVERVIEW_FILE = path.join(PROJECT_ROOT, "投资理财-A股短线与理财小抄.md");
const OVERVIEW_SLUG = ["overview"];

function stripMdExtension(fileName: string) {
  return fileName.endsWith(".md") ? fileName.slice(0, -3) : fileName;
}

async function exists(filePath: string) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

function inferTitleFromMarkdown(content: string) {
  const lines = content.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("# ")) return trimmed.replace(/^#\s+/, "").trim();
  }
  return "Untitled";
}

async function listMarkdownFilesRecursive(dir: string) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const results: string[] = [];

  for (const entry of entries) {
    const entryPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await listMarkdownFilesRecursive(entryPath)));
      continue;
    }
    if (entry.isFile() && entry.name.endsWith(".md")) {
      results.push(entryPath);
    }
  }

  return results;
}

function docFilePathToSlugSegments(filePath: string) {
  const rel = path.relative(TUTORIAL_ROOT, filePath);
  const withoutExt = stripMdExtension(rel);
  return withoutExt.split(path.sep).filter(Boolean);
}

function sortDocs(a: DocDir | DocRef, b: DocDir | DocRef) {
  if (a.isDirectory && !b.isDirectory) return -1;
  if (!a.isDirectory && b.isDirectory) return 1;
  return a.title.localeCompare(b.title, "zh-Hans-CN");
}

function getOrCreateDir(root: DocDir, segments: string[]) {
  let cur = root;
  for (const seg of segments) {
    let next = cur.children.find(
      (c) => c.isDirectory && c.slug[c.slug.length - 1] === seg,
    ) as DocDir | undefined;
    if (!next) {
      next = {
        title: seg,
        slug: [...cur.slug, seg],
        isDirectory: true,
        children: [],
      };
      cur.children.push(next);
    }
    cur = next;
  }
  return cur;
}

export async function getDocsTree(): Promise<DocTree> {
  const root: DocDir = {
    title: "教程",
    slug: [],
    isDirectory: true,
    children: [],
  };

  const tutorialFiles = (await listMarkdownFilesRecursive(TUTORIAL_ROOT)).sort(
    (a, b) => a.localeCompare(b, "zh-Hans-CN"),
  );

  for (const filePath of tutorialFiles) {
    const slug = docFilePathToSlugSegments(filePath);
    const fileName = slug.at(-1) ?? path.basename(filePath);
    const parent = getOrCreateDir(root, slug.slice(0, -1));
    parent.children.push({
      title: fileName,
      slug,
      filePath,
    });
  }

  if (await exists(OVERVIEW_FILE)) {
    root.children.unshift({
      title: "旧版总览（一页纸）",
      slug: OVERVIEW_SLUG,
      filePath: OVERVIEW_FILE,
    });
  }

  const sortRec = (dir: DocDir) => {
    dir.children.sort(sortDocs);
    for (const c of dir.children) {
      if (c.isDirectory) sortRec(c);
    }
  };
  sortRec(root);
  return root;
}

function slugToTutorialFile(slug: string[]) {
  const raw = slug.join(path.sep);
  return path.join(TUTORIAL_ROOT, `${raw}.md`);
}

export async function loadDocBySlug(slug: string[]): Promise<LoadedDoc> {
  if (slug.length === 1 && slug[0] === OVERVIEW_SLUG[0]) {
    const raw = await fs.readFile(OVERVIEW_FILE, "utf8");
    const parsed = matter(raw);
    return {
      title: parsed.data.title?.toString?.() ?? inferTitleFromMarkdown(parsed.content),
      slug,
      filePath: OVERVIEW_FILE,
      content: parsed.content,
    };
  }

  const filePath = slugToTutorialFile(slug);
  const raw = await fs.readFile(filePath, "utf8");
  const parsed = matter(raw);
  return {
    title: parsed.data.title?.toString?.() ?? inferTitleFromMarkdown(parsed.content),
    slug,
    filePath,
    content: parsed.content,
  };
}

function isLikelyWebUrl(href: string) {
  return /^(https?:)?\/\//i.test(href) || href.startsWith("mailto:");
}

function encodeSlugPath(slugPath: string) {
  return slugPath
    .split("/")
    .filter(Boolean)
    .map((seg) => encodeURIComponent(seg))
    .join("/");
}

export function mapMarkdownLinkToRoute(args: {
  href: string;
  currentFilePath: string;
}) {
  const { href, currentFilePath } = args;
  if (!href) return href;
  if (href.startsWith("#")) return href;
  if (isLikelyWebUrl(href)) return href;

  const [beforeHash, hash] = href.split("#");
  const withHash = (base: string) => (hash ? `${base}#${hash}` : base);

  const normalized = beforeHash.replace(/\\/g, "/").trim();

  if (normalized === "" || normalized === ".") return href;

  if (normalized.endsWith("投资理财-A股短线与理财小抄.md")) {
    return withHash(`/docs/${encodeSlugPath(OVERVIEW_SLUG.join("/"))}`);
  }

  if (normalized.startsWith("投资理财教程/")) {
    const rel = normalized.replace(/^投资理财教程\//, "");
    const slugPath = stripMdExtension(rel);
    return withHash(`/docs/${encodeSlugPath(slugPath)}`);
  }

  if (normalized.endsWith(".md")) {
    const resolved = path.resolve(path.dirname(currentFilePath), normalized);
    if (resolved === OVERVIEW_FILE) {
      return withHash(`/docs/${encodeSlugPath(OVERVIEW_SLUG.join("/"))}`);
    }
    if (resolved.startsWith(TUTORIAL_ROOT + path.sep)) {
      const rel = path.relative(TUTORIAL_ROOT, resolved);
      const slugPath = stripMdExtension(rel.replace(/\\/g, "/"));
      return withHash(`/docs/${encodeSlugPath(slugPath)}`);
    }
  }

  return href;
}

