### Changed — may break callers

- **`session end` fails when the keyring is locked** (cli-core 3.23.0), with `provider_unavailable` and reason
  `credentials.unreachable` (exit 12). It answered that nothing was signed in, with exit 0, and the sign-in was there
  again after the unlock. Watch for: a script that signs out must unlock the keyring first and run it again.
- **Five errors carry their own reason:** `notion.mirror-same-name`, `notion.mirror-no-id`,
  `notion.mirror-not-markdown`, `notion.mirror-has-children` and `sync.cursor-invalid`. They carried the general reason of
  their code. Watch for: a script that matched the general reason must match these.

### Fixed

- `sync` and `meetings sync` no longer keep a page or a transcript that Notion cut as if it were whole. Blocks Notion
  left out are read again and kept also when the text has no mark for them. What Notion still does not give is named in
  the sync's warnings, and a cut meeting text says so at its end.
- `sync` and `rows list` keep every reference of a relation or a people property. Before, they kept the 25 that Notion
  puts in a page, with no word about the rest. A page already in the local copy gets the rest when it is next read.
- The next page of `rows list` keeps every `--filter`. Before, the command it offered listed rows without them.
- `documents update` says that the values, icon or cover were changed when the text after them fails, so that only the
  text is sent again.
- `meetings sync` reads every note when more than 50 were edited in one minute. Before, it left out the rest and every
  note edited later, and answered that it was complete.
