import { describe, it, expect, beforeEach, vi } from "vitest";
import * as runCliModule from "../src/lib/runCli.js";
import { append } from "../src/tools/append.js";
import type { Config } from "../src/config.js";

const config: Config = {
  defaultVault: "TestVault",
  allowedVaults: ["TestVault"],
  vaultPaths: { "TestVault": "/tmp/TestVault" },
  obsidianCliPath: "obsidian",
  timeoutMs: 10000,
};

describe("obsidian_append", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("invokes CLI with vault + append + file + content", async () => {
    const spy = vi
      .spyOn(runCliModule, "runCli")
      .mockResolvedValue({ ok: true, stdout: "", stderr: "" });
    const result = await append(config, {
      vault: "TestVault",
      file: "my-note",
      content: "more\n",
    });
    expect(result.ok).toBe(true);
    expect(spy).toHaveBeenCalledWith(config, [
      "vault=TestVault",
      "append",
      "file=my-note",
      "content=more\\n",
    ]);
  });

  it("supports path= instead of file=", async () => {
    const spy = vi
      .spyOn(runCliModule, "runCli")
      .mockResolvedValue({ ok: true, stdout: "", stderr: "" });
    await append(config, {
      vault: "TestVault",
      path: "folder/my-note.md",
      content: "x",
    });
    expect(spy).toHaveBeenCalledWith(config, [
      "vault=TestVault",
      "append",
      "path=folder/my-note.md",
      "content=x",
    ]);
  });

  it("supports inline flag", async () => {
    const spy = vi
      .spyOn(runCliModule, "runCli")
      .mockResolvedValue({ ok: true, stdout: "", stderr: "" });
    await append(config, {
      vault: "TestVault",
      file: "n",
      content: "x",
      inline: true,
    });
    expect(spy).toHaveBeenCalledWith(config, [
      "vault=TestVault",
      "append",
      "file=n",
      "content=x",
      "inline",
    ]);
  });

  it("returns ok:false on CLI error", async () => {
    vi.spyOn(runCliModule, "runCli").mockResolvedValue({
      ok: false,
      error: "boom",
      stderr: "",
    });
    const result = await append(config, { file: "n", content: "x" });
    expect(result.ok).toBe(false);
  });

  it("rejects disallowed vault", async () => {
    const result = await append(config, {
      vault: "Forbidden",
      file: "n",
      content: "x",
    });
    expect(result.ok).toBe(false);
  });

  it("rejects when neither file nor path provided", async () => {
    const result = await append(config, { content: "x" });
    expect(result.ok).toBe(false);
  });
});
