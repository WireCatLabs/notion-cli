### Fixed

- **AI agents get shorter answers from notion over MCP.** `notion_tools_search` returns at most 5 matches, with
  full arguments for the first 2 only; an exact name with `schema: true` gives a command's whole schema. Records an
  agent reads leave out empty fields. The terminal, `--json` and `--full` answers stay the same. `documents show`
  and the other show commands also take `ref` for their reference. Built on @wirecat/cli-core 3.2.0.
