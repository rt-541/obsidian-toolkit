import { readFileSync, globSync } from "node:fs";
import { resolve } from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import type { Config } from "../config.js";
import { resolveVault } from "../config.js";

export const ListTagsInputSchema = z.object({
  vault: z.string().optional(),
  folder: z.string().optional(),
});
export type ListTagsInput = z.infer<typeof ListTagsInputSchema>;

export type ListTagsResult =
  | {
      ok: true;
      data: {
        tier1: { tag: string; count: number }[];
        tier2: { tag: string; count: number }[];
      };
    }
  | { ok: false; error: string };

function tally(map: Map<string, number>, values: unknown): void {
  if (!Array.isArray(values)) return;
  for (const v of values) {
    const s = String(v);
    map.set(s, (map.get(s) ?? 0) + 1);
  }
}

export async function listTags(
  config: Config,
  input: ListTagsInput,
): Promise<ListTagsResult> {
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
  const t1 = new Map<string, number>();
  const t2 = new Map<string, number>();
  for (const rel of files) {
    const raw = readFileSync(resolve(base, rel), "utf8");
    const fm = matter(raw).data as Record<string, unknown>;
    tally(t1, fm.tier1);
    tally(t2, fm.tier2);
  }
  const toArr = (m: Map<string, number>) =>
    [...m.entries()]
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count);
  return { ok: true, data: { tier1: toArr(t1), tier2: toArr(t2) } };
}
