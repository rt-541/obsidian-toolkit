import { z } from "zod";
import type { Config } from "../config.js";
import { resolveVault } from "../config.js";
import { runCli } from "../lib/runCli.js";

export const ExecuteCommandInputSchema = z.object({
  vault: z.string().optional(),
  id: z.string().min(1),
});
export type ExecuteCommandInput = z.infer<typeof ExecuteCommandInputSchema>;

export type ExecuteCommandResult =
  | { ok: true; data: { stdout: string; stderr: string } }
  | { ok: false; error: string };

export async function executeCommand(
  config: Config,
  input: ExecuteCommandInput,
): Promise<ExecuteCommandResult> {
  let resolved;
  try {
    resolved = resolveVault(config, input.vault);
  } catch (err: any) {
    return { ok: false, error: err.message };
  }
  const args = [`vault=${resolved.name}`, "command", `id=${input.id}`];
  const result = await runCli(config, args);
  if (!result.ok) return { ok: false, error: result.error };
  return { ok: true, data: { stdout: result.stdout, stderr: result.stderr } };
}
