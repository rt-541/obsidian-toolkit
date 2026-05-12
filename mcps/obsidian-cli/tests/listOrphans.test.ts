import { describe, it, expect } from "vitest";
import { listOrphans } from "../src/tools/listOrphans.js";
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

describe("obsidian_list_orphans", () => {
  it("lists files with no outbound wikilinks", async () => {
    const result = await listOrphans(config, { vault: "Fixtures" });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.orphans).toContain("query/note-a.md");
    expect(result.data.orphans).not.toContain("sample-note.md");
  });
});
