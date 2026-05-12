import { readFileSync, globSync } from "node:fs";
import { resolve, relative } from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import type { Config } from "../config.js";
import { resolveVault } from "../config.js";

export const ListOrphansInputSchema = z.object({
  vault: z.string().optional(),
  folder: z.string().optional(),
  includeStandalone: z.boolean().optional(),
});
export type ListOrphansInput = z.infer<typeof ListOrphansInputSchema>;

export type ListOrphansResult =
  | { ok: true; data: { orphans: string[]; total: number } }
  | { ok: false; error: string };

const WIKILINK_RE = /\[\[[^\]]+\]\]/;

export async function listOrphans(
  config: Config,
  input: ListOrphansInput,
): Promise<ListOrphansResult> {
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
  const orphans: string[] = [];
  let total = 0;
  for (const rel of files) {
    total++;
    const full = resolve(base, rel);
    const raw = readFileSync(full, "utf8");
    const parsed = matter(raw);
    if (!input.includeStandalone && parsed.data.standalone === true) continue;
    if (!WIKILINK_RE.test(parsed.content)) {
      orphans.push(relative(resolved.path, full).replace(/\\/g, "/"));
    }
  }
  return { ok: true, data: { orphans, total } };
}
