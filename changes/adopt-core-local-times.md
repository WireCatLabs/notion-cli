### Fixed

- **Times show in your own time zone, with the offset.** Text and `--compact` lines print a time as
  `2026-01-15 00:30 +01:00` in the computer's zone, not UTC with no mark. A `--json` answer keeps every UTC field,
  such as `last_edited_time`, and adds `last_edited_time_local` beside it, with the zone in `meta.timezone`
  (cli-core 3.9.0, cli-base 3.2.1).
