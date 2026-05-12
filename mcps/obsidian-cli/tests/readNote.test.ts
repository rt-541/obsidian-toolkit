import { describe, it, expect } from "vitest";
import { readNote } from "../src/tools/readNote.js";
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

describe("obsidian_read_note", () => {
  it("returns frontmatter, body, and wikilinks for a fixture", async () => {
    const result = await readNote(config, {
      vault: "Fixtures",
      path: "sample-note.md",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.frontmatter.tier1).toEqual([
      "homelab",
      "virtualization",
    ]);
    expect(result.data.body).toContain("Body content here");
    expect(result.data.wikilinks).toEqual(["other-note"]);
  });

  it("returns ok:false for missing file", async () => {
    const result = await readNote(config, {
      vault: "Fixtures",
      path: "nope.md",
    });
    expect(result.ok).toBe(false);
  });
});
