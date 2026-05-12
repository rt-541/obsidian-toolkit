import { z } from "zod";
import type { Config } from "../config.js";
import { resolveVault } from "../config.js";
import { runCli } from "../lib/runCli.js";

export const AppendInputSchema = z.object({
  vault: z.string().optional(),
  file: z.string().optional(),
  path: z.string().optional(),
  content: z.string(),
  inline: z.boolean().optional(),
});

export type AppendInput = z.infer<typeof AppendInputSchema>;

export type AppendResult =
  | { ok: true; data: { vault: string; target: string } }
  | { ok: false; error: string };

function escapeContent(content: string): string {
  return content.replace(/\n/g, "\\n").replace(/\t/g, "\\t");
}

export async function append(
  config: Config,
  input: AppendInput,
): Promise<AppendResult> {
  if (!input.file && !input.path) {
    return { ok: false, error: "Provide either file or path" };
  }
  let resolved;
  try {
    resolved = resolveVault(config, input.vault);
  } catch (err: any) {
    return { ok: false, error: err.message };
  }

  const args = [`vault=${resolved.name}`, "append"];
  if (input.path) args.push(`path=${input.path}`);
  else args.push(`file=${input.file}`);
  args.push(`content=${escapeContent(input.content)}`);
  if (input.inline) args.push("inline");

  const result = await runCli(config, args);
  if (!result.ok) return { ok: false, error: result.error };
  return {
    ok: true,
    data: { vault: resolved.name, target: input.file ?? input.path! },
  };
}
