import { describe, it, expect, beforeEach, vi } from "vitest";
import * as runCliModule from "../src/lib/runCli.js";
import { executeCommand } from "../src/tools/executeCommand.js";
import type { Config } from "../src/config.js";

const config: Config = {
  defaultVault: "TestVault",
  allowedVaults: ["TestVault"],
  vaultPaths: { "TestVault": "/tmp/TestVault" },
  obsidianCliPath: "obsidian",
  timeoutMs: 10000,
};

describe("obsidian_execute_command", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("invokes CLI with command + id", async () => {
    const spy = vi.spyOn(runCliModule, "runCli").mockResolvedValue({
      ok: true,
      stdout: "ok",
      stderr: "",
    });
    const result = await executeCommand(config, {
      vault: "TestVault",
      id: "editor:save-file",
    });
    expect(result.ok).toBe(true);
    expect(spy).toHaveBeenCalledWith(config, [
      "vault=TestVault",
      "command",
      "id=editor:save-file",
    ]);
  });

  it("returns ok:false on CLI failure", async () => {
    vi.spyOn(runCliModule, "runCli").mockResolvedValue({
      ok: false,
      error: "boom",
      stderr: "",
    });
    const result = await executeCommand(config, { id: "x" });
    expect(result.ok).toBe(false);
  });

  it("rejects disallowed vault", async () => {
    const result = await executeCommand(config, {
      vault: "Forbidden",
      id: "x",
    });
    expect(result.ok).toBe(false);
  });
});
