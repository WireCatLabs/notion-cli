### Changed — may break callers

- **A `readonly` level stops only a change in Notion, and an agent runs local work through `notion_read`.**
  `tags add|remove`, `folders add` and the other commands that change only this computer run under a `readonly` level,
  and over MCP through `notion_read`; `notion_write` refuses them and names `notion_read`. Page writes, deletes and
  `mirrors sync` stay writes, and `WCNOTION_READ_ONLY` still refuses every local change. From cli-core 3.18.0.
