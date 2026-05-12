import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

const ConfigSchema = z.object({
  defaultVault: z.string(),
  allowedVaults: z.array(z.string()),
  vaultPaths: z.record(z.string(), z.string()),
  obsidianCliPath: z.string().default("obsidian"),
  timeoutMs: z.number().int().positive().default(10000),
});

export type Config = z.infer<typeof ConfigSchema>;

export function loadConfig(): Config {
  const here = dirname(fileURLToPath(import.meta.url));
  const candidates = [
    resolve(here, "../config.json"),
    resolve(here, "../../config.json"),
  ];
  for (const path of candidates) {
    if (existsSync(path)) {
      const raw = JSON.parse(readFileSync(path, "utf8"));
      return ConfigSchema.parse(raw);
    }
  }
  throw new Error(
    `No config.json found. Copy config.example.json to config.json and edit.`,
  );
}

export function resolveVault(config: Config, vault: string | undefined): {
  name: string;
  path: string;
} {
  const name = vault ?? config.defaultVault;
  if (!config.allowedVaults.includes(name)) {
    throw new Error(`Vault "${name}" not in allowedVaults`);
  }
  const path = config.vaultPaths[name];
  if (!path) throw new Error(`No vaultPath configured for "${name}"`);
  return { name, path };
}
