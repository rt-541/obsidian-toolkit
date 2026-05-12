import { z } from "zod";
import type { Config } from "../config.js";
import { resolveVault } from "../config.js";
import { runCli } from "../lib/runCli.js";

export const CreateNoteInputSchema = z.object({
  vault: z.string().optional(),
  name: z.string().min(1),
  path: z.string().optional(),
  content: z.string(),
});

export type CreateNoteInput = z.infer<typeof CreateNoteInputSchema>;

export type CreateNoteResult =
  | { ok: true; data: { vault: string; note: string } }
  | { ok: false; error: string };

function escapeContent(content: string): string {
  return content.replace(/\n/g, "\\n").replace(/\t/g, "\\t");
}

export async function createNote(
  config: Config,
  input: CreateNoteInput,
): Promise<CreateNoteResult> {
  let resolved;
  try {
    resolved = resolveVault(config, input.vault);
  } catch (err: any) {
    return { ok: false, error: err.message };
  }

  const args = [`vault=${resolved.name}`, "create"];
  if (input.path) args.push(`path=${input.path}`);
  else args.push(`name=${input.name}`);
  args.push(`content=${escapeContent(input.content)}`);

  const result = await runCli(config, args);
  if (!result.ok) return { ok: false, error: result.error };
  return { ok: true, data: { vault: resolved.name, note: input.name } };
}
