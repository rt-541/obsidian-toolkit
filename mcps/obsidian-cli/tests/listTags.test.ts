import { describe, it, expect } from "vitest";
import { listTags } from "../src/tools/listTags.js";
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

describe("obsidian_list_tags", () => {
  it("collects tier-1 and tier-2 tags with counts", async () => {
    const result = await listTags(config, { vault: "Fixtures", folder: "query" });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const t1 = Object.fromEntries(result.data.tier1.map((x) => [x.tag, x.count]));
    expect(t1.homelab).toBe(2);
    expect(t1.virtualization).toBe(1);
    expect(t1["trading-bot"]).toBe(1);
    const t2 = Object.fromEntries(result.data.tier2.map((x) => [x.tag, x.count]));
    expect(t2.proxmox).toBe(2);
    expect(t2.lxc).toBe(1);
  });
});
