import { describe, it, expect } from "vitest";
import { queryByTags } from "../src/tools/queryByTags.js";
import type { Config } from "../src/config.js";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const fixtureVaultPath = resolve(here, "fixtures");

const config: Config = {
  defaultVault: "Fixtures",
  allowedVaults: ["Fixtures"],
  vaultPaths: { Fixtures: fixtureVaultPath },
  obsidianCliPath: "obsidian",
  timeoutMs: 10000,
};

describe("obsidian_query_by_tags", () => {
  it("finds notes by tier-2 intersection across subfolder", async () => {
    const result = await queryByTags(config, {
      vault: "Fixtures",
      folder: "query",
      tier2: ["proxmox"],
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const paths = result.data.matches.map((m) => m.path).sort();
    expect(paths).toEqual(["query/note-a.md", "query/note-c.md"]);
  });

  it("finds by tier-1 + status filter", async () => {
    const result = await queryByTags(config, {
      vault: "Fixtures",
      folder: "query",
      tier1: ["homelab"],
      status: ["in-progress"],
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.matches).toHaveLength(1);
    expect(result.data.matches[0].path).toBe("query/note-a.md");
  });

  it("returns empty matches when nothing matches", async () => {
    const result = await queryByTags(config, {
      vault: "Fixtures",
      folder: "query",
      tier2: ["nonexistent-tag"],
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.matches).toEqual([]);
  });
});
