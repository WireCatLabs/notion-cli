### Fixed

- **Every `sync` indexes the new text for search by meaning, until its time limit, not 600 passages a run.**
  `--embed` is no longer needed and stays accepted. Without the meaning model the sync still saves the pages and
  names `notion models download <model>` instead of failing.
- **Built on @wirecat/cli-core 3.15.5 and @wirecat/cli-base 3.2.10** (were 3.12.0 and 3.2.5). cli-core 3.15.5 is the
  release that embeds on every sync, and it needs cli-base 3.2.8 or newer. `notion meetings sync --meeting` now also
  stores the meeting's files.
