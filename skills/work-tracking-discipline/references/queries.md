# Query Patterns for the Work-Log

Two canonical query shapes via `obsidian_query_by_tags`. The vault and folder names below are examples; substitute whatever your setup uses.

## Fine-grained: duplicate-effort detection at task start

Goal: find work in the last 90 days that touched the same specific topic.

```ts
obsidian_query_by_tags({
  vault: "WorkLog",
  folder: "work-log",
  tier2: ["topic-a", "topic-b"],       // candidate tier-2s from the request
  endedAfter: "2026-02-11",            // ~90 days back from today
})
```

Surface the top 3 matches with one-line summaries from `frontmatter.summary`, then ask the user whether the new work duplicates / extends / supersedes them.

## Coarse-grained: open work for the active project at session start

Goal: show what's planned or in-progress for the project being worked on.

```ts
obsidian_query_by_tags({
  vault: "WorkLog",
  folder: "work-log",
  tier1: ["<active-project>"],         // a tier-1 from your registry
  status: ["planned", "in-progress"],
})
```

Surface all matches. The user uses this to pick what to work on next, or to remember what was already underway.

## Tag suggestion (before adding a new tier-2)

Before introducing a fresh tier-2, list existing ones and prefer near-matches:

```ts
obsidian_list_tags({ vault: "WorkLog", folder: "work-log" })
```

If a candidate is within edit distance 2 of an existing tag, use the existing one. For example `pi-hole` vs `pihole`: pick whichever already exists, don't fragment.
