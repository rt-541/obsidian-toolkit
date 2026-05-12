import { describe, it, expect, beforeEach, vi } from "vitest";
import * as runCliModule from "../src/lib/runCli.js";
import { createNote } from "../src/tools/createNote.js";
import type { Config } from "../src/config.js";

const config: Config = {
  defaultVault: "TestVault",
  allowedVaults: ["TestVault"],
  vaultPaths: { "TestVault": "/tmp/TestVault" },
  obsidianCliPath: "obsidian",
  timeoutMs: 10000,
};

describe("obsidian_create_note", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("invokes obsidian CLI with create + vault + name + content", async () => {
    const spy = vi
      .spyOn(runCliModule, "runCli")
      .mockResolvedValue({ ok: true, stdout: "created", stderr: "" });

    const result = await createNote(config, {
      vault: "TestVault",
      name: "test-note",
      content: "# Hello\n",
    });

    expect(result.ok).toBe(true);
    expect(spy).toHaveBeenCalledWith(config, [
      "vault=TestVault",
      "create",
      "name=test-note",
      "content=# Hello\\n",
    ]);
  });

  it("returns ok:false when CLI fails", async () => {
    vi.spyOn(runCliModule, "runCli").mockResolvedValue({
      ok: false,
      error: "boom",
      stderr: "details",
    });

    const result = await createNote(config, {
      vault: "TestVault",
      name: "x",
      content: "y",
    });

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("boom");
  });

  it("rejects vaults not in allowedVaults", async () => {
    const result = await createNote(config, {
      vault: "Forbidden",
      name: "x",
      content: "y",
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/not in allowedVaults/);
  });
});
