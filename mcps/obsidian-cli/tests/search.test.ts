import { describe, it, expect, beforeEach, vi } from "vitest";
import * as runCliModule from "../src/lib/runCli.js";
import { search } from "../src/tools/search.js";
import type { Config } from "../src/config.js";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

const config: Config = {
  defaultVault: "Fixtures",
  allowedVaults: ["Fixtures"],
  vaultPaths: { Fixtures: resolve(here, "fixtures") },
  obsidianCliPath: "obsidian",
  timeoutMs: 10000,
};

describe("obsidian_search", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("grep mode returns matches with context", async () => {
    const result = await search(config, {
      vault: "Fixtures",
      query: "Body content",
      mode: "grep",
      contextLines: 0,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    if (result.data.mode !== "grep") throw new Error("expected grep mode");
    expect(result.data.hits.length).toBeGreaterThan(0);
    expect(result.data.hits[0].path).toBe("sample-note.md");
  });

  it("ui mode invokes CLI with global-search:open", async () => {
    const spy = vi
      .spyOn(runCliModule, "runCli")
      .mockResolvedValue({ ok: true, stdout: "", stderr: "" });
    const result = await search(config, {
      vault: "Fixtures",
      query: "anything",
      mode: "ui",
      contextLines: 1,
    });
    expect(result.ok).toBe(true);
    expect(spy).toHaveBeenCalledWith(config, [
      "vault=Fixtures",
      "command",
      "id=global-search:open",
    ]);
  });
});
