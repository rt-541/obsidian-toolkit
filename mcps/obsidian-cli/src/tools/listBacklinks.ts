import { z } from "zod";
import type { Config } from "../config.js";
import { resolveVault } from "../config.js";
import { runCli } from "../lib/runCli.js";

export const ListBacklinksInputSchema = z.object({
  vault: z.string().optional(),
  file: z.string().optional(),
  path: z.string().optional(),
});
export type ListBacklinksInput = z.infer<typeof ListBacklinksInputSchema>;

export type ListBacklinksResult =
  | { ok: true; data: { backlinks: Array<{ source: string; count?: number }> } }
  | { ok: false; error: string };

export async function listBacklinks(
  config: Config,
  input: ListBacklinksInput,
): Promise<ListBacklinksResult> {
  if (!input.file && !input.path) {
    return { ok: false, error: "Provide either file or path" };
  }
  let resolved;
  try {
    resolved = resolveVault(config, input.vault);
  } catch (err: any) {
    return { ok: false, error: err.message };
  }
  const args = [`vault=${resolved.name}`, "backlinks", "format=json", "counts"];
  if (input.path) args.push(`path=${input.path}`);
  else args.push(`file=${input.file}`);
  const result = await runCli(config, args);
  if (!result.ok) return { ok: false, error: result.error };
  try {
    const parsed = JSON.parse(result.stdout);
    return { ok: true, data: { backlinks: parsed } };
  } catch (err: any) {
    return { ok: false, error: `Failed to parse backlinks JSON: ${err.message}` };
  }
}
