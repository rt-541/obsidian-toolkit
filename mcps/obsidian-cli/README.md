# obsidian-cli MCP

MCP server wrapping the official [Obsidian CLI](https://help.obsidian.md/obsidian-cli). Lets Claude (or any MCP client) create, read, append, query, and search across one or more Obsidian vaults from a single running Obsidian process.

## Install

```sh
npm install
cp config.example.json config.json
# edit config.json: defaultVault, allowedVaults, vaultPaths
npm run build
```

## Register with Claude Code

```sh
claude mcp add obsidian-cli --scope user -- node "$(pwd)/dist/index.js"
```

User scope means the MCP is available in any Claude session, not just the current project directory.

## Tools

| Tool | Notes |
|---|---|
| `obsidian_create_note` | Creates a note. Optional `path=` for subfolder, `name=` for vault root. |
| `obsidian_append` | Appends to an existing note, by `file=` or `path=`. |
| `obsidian_read_note` | Returns frontmatter, body, and extracted wikilinks. |
| `obsidian_query_by_tags` | Find notes by tier-1 / tier-2 tag intersection. |
| `obsidian_list_backlinks` | Backlinks via CLI. |
| `obsidian_list_orphans` | Notes with zero outbound wikilinks. |
| `obsidian_list_tags` | Tier-1 + tier-2 tag counts. |
| `obsidian_search` | `mode=grep` (programmatic) or `mode=ui` (opens Obsidian search panel). |
| `obsidian_execute_command` | Invoke any registered Obsidian command by ID. |

## Tests

```sh
npm test
```

24 unit tests. CLI-backed tools mock `execa` so the tests do not require a running Obsidian.
