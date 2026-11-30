### Fixed

- **An agent that asks notion to "show a page" finds `documents show`.** `notion_tools_search` now ranks it among the
  first two for "show page". Before, it was not in the first five, because the shared command's help never says
  "page". Only the search knows the word: the command and its help stay the same. Built on @wirecat/cli-core 3.5.1
  (was 3.4.1), which also brings `memories search` the query language (OR, `-word`, `"a phrase"`).
