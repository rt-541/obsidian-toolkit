import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import type { Config } from "../config.js";
import { resolveVault } from "../config.js";

export const ReadNoteInputSchema = z.object({
  vault: z.string().optional(),
  path: z.string(),
});
export type ReadNoteInput = z.infer<typeof ReadNoteInputSchema>;

export type ReadNoteResult =
  | {
      ok: true;
      data: {
        vault: string;
        path: string;
        frontmatter: Record<string, unknown>;
        body: string;
        wikilinks: string[];
      };
    }
  | { ok: false; error: string };

function extractWikilinks(body: string): string[] {
  const re = /\[\[([^\]|#]+)(?:[#|][^\]]*)?\]\]/g;
  const out = new Set<string>();
  let m;
  while ((m = re.exec(body)) !== null) out.add(m[1].trim());
  return [...out];
}

export async function readNote(
  config: Config,
  input: ReadNoteInput,
): Promise<ReadNoteResult> {
  let resolved;
  try {
    resolved = resolveVault(config, input.vault);
  } catch (err: any) {
    return { ok: false, error: err.message };
  }
  const full = resolve(resolved.path, input.path);
  if (!existsSync(full)) {
    return { ok: false, error: `File not found: ${input.path}` };
  }
  const raw = readFileSync(full, "utf8");
  const parsed = matter(raw);
  return {
    ok: true,
    data: {
      vault: resolved.name,
      path: input.path,
      frontmatter: parsed.data,
      body: parsed.content,
      wikilinks: extractWikilinks(parsed.content),
    },
  };
}
