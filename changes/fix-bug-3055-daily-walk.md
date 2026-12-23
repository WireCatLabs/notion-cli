### Fixed

- `sync` no longer misses edits on the day of its full walk. A page shared with the token whose parent is not shared
  was left out of that walk, and so were the pages and database rows below it, while the sync's position moved past
  their edits, so the local copy stayed old until `sync --rescan`. The walk now covers them. It also finds an old page
  shared later under such a parent. The first full walk after the upgrade brings back what earlier ones missed.
