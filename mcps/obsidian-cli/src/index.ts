#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { loadConfig } from "./config.js";
import { createNote, CreateNoteInputSchema } from "./tools/createNote.js";
import { append, AppendInputSchema } from "./tools/append.js";
import { readNote, ReadNoteInputSchema } from "./tools/readNote.js";
import { queryByTags, QueryByTagsInputSchema } from "./tools/queryByTags.js";
import { listBacklinks, ListBacklinksInputSchema } from "./tools/listBacklinks.js";
import { listOrphans, ListOrphansInputSchema } from "./tools/listOrphans.js";
import { listTags, ListTagsInputSchema } from "./tools/listTags.js";
import { search, SearchInputSchema } from "./tools/search.js";
import { executeCommand, ExecuteCommandInputSchema } from "./tools/executeCommand.js";

const config = loadConfig();

const server = new Server(
  { name: "obsidian-cli-mcp", version: "0.1.0" },
  { capabilities: { tools: {} } },
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "obsidian_create_note",
      description:
        "Create a new note in an Obsidian vault. Optionally specify path; otherwise note is created at vault root with the given name.",
      inputSchema: {
        type: "object",
        properties: {
          vault: { type: "string", description: "Vault name (defaults to defaultVault from config)" },
          name: { type: "string", description: "Note name (no .md extension)" },
          path: { type: "string", description: "Folder path within vault (optional)" },
          content: { type: "string", description: "Initial markdown content (include frontmatter)" },
        },
        required: ["name", "content"],
      },
    },
    {
      name: "obsidian_append",
      description: "Append content to an existing note in an Obsidian vault.",
      inputSchema: {
        type: "object",
        properties: {
          vault: { type: "string" },
          file: { type: "string", description: "Note name (resolves like wikilinks)" },
          path: { type: "string", description: "Exact path; takes precedence over file" },
          content: { type: "string" },
          inline: { type: "boolean", description: "Append without preceding newline" },
        },
        required: ["content"],
      },
    },
    {
      name: "obsidian_read_note",
      description:
        "Read a note from an Obsidian vault. Returns frontmatter, body, and extracted wikilinks.",
      inputSchema: {
        type: "object",
        properties: {
          vault: { type: "string" },
          path: { type: "string", description: "Path within vault, including .md" },
        },
        required: ["path"],
      },
    },
    {
      name: "obsidian_query_by_tags",
      description:
        "Find notes by tier-1 / tier-2 tag intersection. Primary primitive for duplicate-effort detection.",
      inputSchema: {
        type: "object",
        properties: {
          vault: { type: "string" },
          folder: { type: "string", description: "Restrict to a subfolder" },
          tier1: { type: "array", items: { type: "string" } },
          tier2: { type: "array", items: { type: "string" } },
          status: { type: "array", items: { type: "string" } },
          startedAfter: { type: "string", description: "ISO date; filter notes started on or after" },
          endedAfter: { type: "string", description: "ISO date; filter notes ended on or after" },
        },
      },
    },
    {
      name: "obsidian_list_backlinks",
      description: "List backlinks to a note via the Obsidian CLI.",
      inputSchema: {
        type: "object",
        properties: {
          vault: { type: "string" },
          file: { type: "string" },
          path: { type: "string" },
        },
      },
    },
    {
      name: "obsidian_list_orphans",
      description: "List notes with zero outbound wikilinks (filesystem scan).",
      inputSchema: {
        type: "object",
        properties: {
          vault: { type: "string" },
          folder: { type: "string" },
          includeStandalone: { type: "boolean" },
        },
      },
    },
    {
      name: "obsidian_list_tags",
      description: "List unique tier-1 and tier-2 frontmatter tags with counts.",
      inputSchema: {
        type: "object",
        properties: {
          vault: { type: "string" },
          folder: { type: "string" },
        },
      },
    },
    {
      name: "obsidian_search",
      description:
        "Search the vault. mode=grep returns matches programmatically; mode=ui opens the Obsidian search panel.",
      inputSchema: {
        type: "object",
        properties: {
          vault: { type: "string" },
          query: { type: "string" },
          mode: { type: "string", enum: ["grep", "ui"], default: "grep" },
          folder: { type: "string" },
          contextLines: { type: "number", default: 1 },
        },
        required: ["query"],
      },
    },
    {
      name: "obsidian_execute_command",
      description: "Escape hatch: invoke any registered Obsidian command by ID.",
      inputSchema: {
        type: "object",
        properties: {
          vault: { type: "string" },
          id: { type: "string" },
        },
        required: ["id"],
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  switch (name) {
    case "obsidian_create_note": {
      const parsed = CreateNoteInputSchema.parse(args);
      const result = await createNote(config, parsed);
      return { content: [{ type: "text", text: JSON.stringify(result) }] };
    }
    case "obsidian_append": {
      const parsed = AppendInputSchema.parse(args);
      const result = await append(config, parsed);
      return { content: [{ type: "text", text: JSON.stringify(result) }] };
    }
    case "obsidian_read_note": {
      const parsed = ReadNoteInputSchema.parse(args);
      const result = await readNote(config, parsed);
      return { content: [{ type: "text", text: JSON.stringify(result) }] };
    }
    case "obsidian_query_by_tags": {
      const parsed = QueryByTagsInputSchema.parse(args);
      const result = await queryByTags(config, parsed);
      return { content: [{ type: "text", text: JSON.stringify(result) }] };
    }
    case "obsidian_list_backlinks": {
      const parsed = ListBacklinksInputSchema.parse(args);
      const result = await listBacklinks(config, parsed);
      return { content: [{ type: "text", text: JSON.stringify(result) }] };
    }
    case "obsidian_list_orphans": {
      const parsed = ListOrphansInputSchema.parse(args);
      const result = await listOrphans(config, parsed);
      return { content: [{ type: "text", text: JSON.stringify(result) }] };
    }
    case "obsidian_list_tags": {
      const parsed = ListTagsInputSchema.parse(args);
      const result = await listTags(config, parsed);
      return { content: [{ type: "text", text: JSON.stringify(result) }] };
    }
    case "obsidian_search": {
      const parsed = SearchInputSchema.parse(args);
      const result = await search(config, parsed);
      return { content: [{ type: "text", text: JSON.stringify(result) }] };
    }
    case "obsidian_execute_command": {
      const parsed = ExecuteCommandInputSchema.parse(args);
      const result = await executeCommand(config, parsed);
      return { content: [{ type: "text", text: JSON.stringify(result) }] };
    }
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);
