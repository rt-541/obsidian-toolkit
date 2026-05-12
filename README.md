# obsidian-toolkit

A small toolkit for driving Obsidian vaults from Claude:

- **MCP server** wrapping the official Obsidian CLI so Claude can create, read, append, query, list-tags, list-orphans, list-backlinks, search, and execute commands across one or more vaults.
- **Skill** (`work-tracking-discipline`) that wires the MCP into a structured work-tracking habit: tag-driven duplicate-effort detection at task start, task/session logs as you go, link-on-touch hygiene.
- **Conventions** for frontmatter shape, tier-1/tier-2 tagging, cross-vault linking via Obsidian URIs, and a lightweight schema for D&D content.

The MCP is generic. The skill and conventions are opinionated but adaptable. Replace example vault names and tier-1 tags with whatever fits your setup.

## Repo layout

```
obsidian-toolkit/
├── mcps/
│   └── obsidian-cli/              MCP server source, tests, example config
├── skills/
│   └── work-tracking-discipline/  Claude skill: SKILL.md + references
└── docs/
    ├── linking-convention.md      wikilinks within vault, Obsidian URIs across
    └── dnd-schema.md              frontmatter conventions for TTRPG content
```

## Prerequisites

- Node.js 22 or newer.
- The official Obsidian CLI on `PATH`. The MCP shells out to it. Most CLI-backed tools require Obsidian to be running; filesystem-only tools (read_note, query_by_tags, list_orphans, list_tags, grep-mode search) work without it.
- An Obsidian vault you want to point Claude at.

## Install the MCP

```sh
cd mcps/obsidian-cli
npm install
cp config.example.json config.json
# edit config.json: set your defaultVault, allowedVaults, and vaultPaths
npm run build
npm test          # 24 unit tests; should all pass

# register with Claude Code (user scope so it's available everywhere)
claude mcp add obsidian-cli --scope user -- node "$(pwd)/dist/index.js"
claude mcp list   # verify "obsidian-cli: ... ✓ Connected"
```

`config.example.json` keys:

- `defaultVault`: vault name used when a tool call omits `vault`.
- `allowedVaults`: explicit allow-list. Anything not here is rejected.
- `vaultPaths`: vault-name → filesystem path. Forward slashes work on Windows.
- `obsidianCliPath`: defaults to `"obsidian"` on `PATH`. Override if elsewhere.
- `timeoutMs`: CLI invocation timeout. Default 10000.

## Install the skill

Copy the skill folder into your Claude skills directory:

```sh
# Windows
xcopy /E /I skills\work-tracking-discipline %USERPROFILE%\.claude\skills\work-tracking-discipline

# macOS / Linux
cp -R skills/work-tracking-discipline ~/.claude/skills/work-tracking-discipline
```

Then in Claude:

```
/skills
```

`work-tracking-discipline` should appear in the list.

## Tools the MCP exposes

| Tool | Purpose |
|---|---|
| `obsidian_create_note` | Create a note (optionally with frontmatter, in any vault subfolder). |
| `obsidian_append` | Append content to an existing note (by name or path). |
| `obsidian_read_note` | Read a note: returns frontmatter, body, extracted wikilinks. |
| `obsidian_query_by_tags` | Find notes by tier-1/tier-2 tag intersection. Duplicate-effort detection. |
| `obsidian_list_backlinks` | List backlinks via Obsidian CLI. |
| `obsidian_list_orphans` | List notes with zero outbound wikilinks. |
| `obsidian_list_tags` | Inventory of tier-1 + tier-2 tags with counts. |
| `obsidian_search` | Grep-mode (programmatic) or UI-mode (opens Obsidian's search panel). |
| `obsidian_execute_command` | Escape hatch: invoke any registered Obsidian command by ID. |

## Conventions

The skill assumes:

1. Notes carry YAML frontmatter with `tier1` (required), `tier2` (optional), `status`, and a few date fields. Full schema in `skills/work-tracking-discipline/references/frontmatter-schema.md`.
2. Tier-1 tags come from a controlled registry (you maintain the canonical list). See `skills/work-tracking-discipline/references/tier1-tags.example.md` for the template.
3. Wikilinks are used within a vault; cross-vault references use Obsidian URIs. See `docs/linking-convention.md`.

None of these are strict requirements of the MCP itself. They're the discipline the skill expects.

## License

MIT. See [LICENSE](LICENSE).
