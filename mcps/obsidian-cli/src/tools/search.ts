import { readFileSync, globSync } from "node:fs";
import { resolve, relative } from "node:path";
import { z } from "zod";
import type { Config } from "../config.js";
import { resolveVault } from "../config.js";
import { runCli } from "../lib/runCli.js";

export const SearchInputSchema = z.object({
  vault: z.string().optional(),
  query: z.string().min(1),
  mode: z.enum(["grep", "ui"]).default("grep"),
  folder: z.string().optional(),
  contextLines: z.number().int().min(0).max(10).default(1),
});
export type SearchInput = z.infer<typeof SearchInputSchema>;

export type SearchHit = {
  path: string;
  line: number;
  excerpt: string;
};

export type SearchResult =
  | { ok: true; data: { hits: SearchHit[]; mode: "grep" } }
  | { ok: true; data: { mode: "ui"; opened: boolean } }
  | { ok: false; error: string };

export async function search(
  config: Config,
  input: SearchInput,
): Promise<SearchResult> {
  let resolved;
  try {
    resolved = resolveVault(config, input.vault);
  } catch (err: any) {
    return { ok: false, error: err.message };
  }

  if (input.mode === "ui") {
    const args = [`vault=${resolved.name}`, "command", `id=global-search:open`];
    const result = await runCli(config, args);
    if (!result.ok) return { ok: false, error: result.error };
    return { ok: true, data: { mode: "ui", opened: true } };
  }

  const base = input.folder
    ? resolve(resolved.path, input.folder)
    : resolved.path;
  const files = globSync("**/*.md", { cwd: base }) as string[];
  const re = new RegExp(input.query, "i");
  const hits: SearchHit[] = [];
  for (const rel of files) {
    const full = resolve(base, rel);
    const lines = readFileSync(full, "utf8").split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      if (re.test(lines[i])) {
        const start = Math.max(0, i - input.contextLines);
        const end = Math.min(lines.length, i + input.contextLines + 1);
        hits.push({
          path: relative(resolved.path, full).replace(/\\/g, "/"),
          line: i + 1,
          excerpt: lines.slice(start, end).join("\n"),
        });
      }
    }
  }
  return { ok: true, data: { hits, mode: "grep" } };
}
