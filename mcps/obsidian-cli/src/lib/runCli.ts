import { execa } from "execa";
import type { Config } from "../config.js";

export type CliResult =
  | { ok: true; stdout: string; stderr: string }
  | { ok: false; error: string; stderr: string };

export async function runCli(
  config: Config,
  args: string[],
): Promise<CliResult> {
  try {
    const { stdout, stderr } = await execa(config.obsidianCliPath, args, {
      timeout: config.timeoutMs,
    });
    return { ok: true, stdout, stderr };
  } catch (err: any) {
    return {
      ok: false,
      error: err.shortMessage ?? err.message ?? String(err),
      stderr: err.stderr ?? "",
    };
  }
}
