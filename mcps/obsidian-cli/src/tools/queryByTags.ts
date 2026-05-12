import { readFileSync, globSync } from "node:fs";
import { resolve, relative } from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import type { Config } from "../config.js";
import { resolveVault } from "../config.js";

export const QueryByTagsInputSchema = z.object({
  vault: z.string().optional(),
  folder: z.string().optional(),
  tier1: z.array(z.string()).optional(),
  tier2: z.array(z.string()).optional(),
  status: z.array(z.string()).optional(),
  startedAfter: z.string().optional(),
  endedAfter: z.string().optional(),
});
export type QueryByTagsInput = z.infer<typeof QueryByTagsInputSchema>;

export type Match = {
  path: string;
  frontmatter: Record<string, unknown>;
};

export type QueryByTagsResult =
  | { ok: true; data: { matches: Match[] } }
  | { ok: false; error: string };

function intersects(a: unknown, b: string[] | undefined): boolean {
  if (!b || b.length === 0) return true;
  if (!Array.isArray(a)) return false;
  return a.some((x) => b.includes(String(x)));
}

export async function queryByTags(
  config: Config,
  input: QueryByTagsInput,
): Promise<QueryByTagsResult> {
  let resolved;
  try {
    resolved = resolveVault(config, input.vault);
  } catch (err: any) {
    return { ok: false, error: err.message };
  }

  const base = input.folder
    ? resolve(resolved.path, input.folder)
    : resolved.path;

  const files = globSync("**/*.md", { cwd: base }) as string[];
  const matches: Match[] = [];

  for (const rel of files) {
    const full = resolve(base, rel);
    const raw = readFileSync(full, "utf8");
    const fm = matter(raw).data as Record<string, unknown>;

    if (!intersects(fm.tier1, input.tier1)) continue;
    if (!intersects(fm.tier2, input.tier2)) continue;
    if (input.status && !input.status.includes(String(fm.status))) continue;
    if (input.startedAfter && String(fm.started) < input.startedAfter) continue;
    if (input.endedAfter && String(fm.ended) < input.endedAfter) continue;

    matches.push({
      path: relative(resolved.path, full).replace(/\\/g, "/"),
      frontmatter: fm,
    });
  }

  return { ok: true, data: { matches } };
}
