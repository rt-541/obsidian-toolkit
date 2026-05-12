import { describe, it, expect, beforeEach, vi } from "vitest";
import * as runCliModule from "../src/lib/runCli.js";
import { listBacklinks } from "../src/tools/listBacklinks.js";
import type { Config } from "../src/config.js";

const config: Config = {
  defaultVault: "TestVault",
  allowedVaults: ["TestVault"],
  vaultPaths: { "TestVault": "/tmp/TestVault" },
  obsidianCliPath: "obsidian",
  timeoutMs: 10000,
};

describe("obsidian_list_backlinks", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("invokes CLI with backlinks + format=json + counts + file", async () => {
    const spy = vi.spyOn(runCliModule, "runCli").mockResolvedValue({
      ok: true,
      stdout: '[{"source":"a.md","count":2}]',
      stderr: "",
    });
    const result = await listBacklinks(config, {
      vault: "TestVault",
      file: "target",
    });
    expect(result.ok).toBe(true);
    expect(spy).toHaveBeenCalledWith(config, [
      "vault=TestVault",
      "backlinks",
      "format=json",
      "counts",
      "file=target",
    ]);
    if (result.ok) expect(result.data.backlinks).toEqual([{ source: "a.md", count: 2 }]);
  });

  it("returns ok:false on CLI error", async () => {
    vi.spyOn(runCliModule, "runCli").mockResolvedValue({
      ok: false,
      error: "boom",
      stderr: "",
    });
    const result = await listBacklinks(config, { file: "x" });
    expect(result.ok).toBe(false);
  });

  it("rejects when neither file nor path provided", async () => {
    const result = await listBacklinks(config, {});
    expect(result.ok).toBe(false);
  });
});
