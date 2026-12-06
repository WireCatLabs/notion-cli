### Fixed

- **Every `sync` indexes the new text for search by meaning, until its time limit, not 600 passages a run.**
  `--embed` is no longer needed and stays accepted. Without the meaning model the sync still saves the pages and
  names `notion models download <model>` instead of failing.
