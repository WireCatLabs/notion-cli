# Changelog

Notable changes to `@wirecat/notion-cli`. One section per version, newest first.

## 0.19.0 — 14.12.2026

### Changed — may break callers

- **A locked or unreachable keyring is its own error, never "not signed in"** (cli-core 3.22.0, cli-base 3.8.0). The
  command fails with `provider_unavailable` and reason `credentials.unreachable` (exit 12) and asks to unlock the
  keyring. It was `configuration_error` with `keyring.unreachable` (exit 3). Watch for: a script that matched the old
  reason or exit 3 must match the new ones.

## 0.18.2 — 10.12.2026

### Added

- **People in a database row's people properties (Owner, Assignee, Reviewer) become people in the store.** A sync
  saves each one as a Notion identity, matched by exact email with the person who has it, and links the row to them
  under the property's name as the role (`property:Owner`). `catalog search person:` finds a row by them, and
  `identities link` can join one to a person by hand. A bot is left out when the connection may read users. A row
  synced before is read again once by the next sync, only when the connection may read email addresses. Notion's page
  read gives at most 25 people per property, so a longer list is cut there. The id to link by hand is on the row's
  actors in `catalog show`. `documents people` and `identities list` still name only the creator and last editor, the
  roles the shared documents commands know.

### Fixed

- **One name alone no longer merges a Notion page's person into a contact** (cli-core 3.20.12): the pair is proposed
  in `people review`. An email address still joins them.
- Built on @wirecat/cli-core 3.20.12 (was 3.20.4). Store version 94.

## 0.18.1 — 09.12.2026

### Fixed

- **`catalog search person:` finds a page by its creator or last editor.** The catalog got no people from Notion, so
  a `person:` search found nothing, though `documents list person:` did. Once a sync has read a page, its catalog
  entry names the creator and last editor by Notion id, and by name and email where the connection may read them.
  A bot is left out when the connection may read users; without that, Notion does not say who is a bot. A page with
  pages under it keeps those names when a later sync or `catalog import` files it from the listing again. People
  properties of a database row (Owner, Assignee) are still row data, not authors.

## 0.18.0 — 09.12.2026

### Changed — may break callers

- **`mcp add` installs a profile that may write without `--allow-writes`** (cli-core 3.20). It says on stderr how many
  tools may write and how to turn writes off. `--allow-writes` is still accepted and does nothing.

### Fixed

- **Fewer "database is locked" waits in a store shared with other WireCat tools** (cli-core 3.20.3 and 3.20.4). Store
  writes hold the write lock for less time, and on a slow disk the write-ahead log is synced outside the lock.
- Built on @wirecat/cli-core 3.20.4 and @wirecat/cli-base 3.5.0 (were 3.19.2 and 3.3.2).
- **A `readonly` profile refuses `account remove --delete-data`**, which deletes the account's data from this
  computer. `--keep-data` runs as before.
- **The sign-in steps ask for a connection that can write.** `notion` reads and writes by default, but the steps for
  an internal connection advised read capabilities only, so an agent could not change a page the tool allowed it to.
  They now ask for Read content, Update content and Insert content, plus the comment capabilities, and say how to keep
  the tool read only: `notion config set writes off`, Desktop's "Allow changes" switch, or a connection with only the
  read capabilities. Desktop's sign-in text says the same.

## 0.17.1 — 09.12.2026

### Fixed

- **`serve` no longer keeps one CPU core busy.** Its upkeep rescanned every source's words for typo correction again
  and again on a large store; it now resumes where it stopped. Built on @wirecat/cli-core 3.19.2 (was 3.19.0).
- **An MCP call answers as the same command in a terminal** (cli-core 3.19.0): the same refusals with the owner's fix
  line, MCP field names in errors, option defaults in the tool schemas, and a command kept off MCP says that the owner
  runs it in a terminal.

## 0.17.0 — 08.12.2026

### Changed — may break callers

- **A `readonly` level stops only a change in Notion, and an agent runs local work through `notion_read`.**
  `tags add|remove`, `folders add` and the other commands that change only this computer run under a `readonly` level,
  and over MCP through `notion_read`; `notion_write` refuses them and names `notion_read`. Page writes, deletes and
  `mirrors sync` stay writes, and `WCNOTION_READ_ONLY` still refuses every local change. From cli-core 3.18.0.

## 0.16.4 — 08.12.2026

### Fixed

- **Built on @wirecat/cli-core 3.17.5 and @wirecat/cli-base 3.3.2 (were 3.15.5 and 3.2.10).** Search by meaning uses
  `embeddinggemma-gpu` by default: the same EmbeddingGemma model through llama.cpp, 3-5x faster where a GPU answers,
  and a store moves to it a part per sync. Every WireCat tool that shares the store must be on this core, or it
  embeds the old vectors again. No console window flashes on Windows when a tool starts a program or a schedule
  runs. `mcp add hermes` adds the profile's MCP server to Hermes Agent.
- **A refused write names the line that allows it.** A permission level, a write switch or the read-only lock now
  refuses with the reason `permission.level`, `permission.ceiling` or `permission.read-only-lock` and the command the
  owner runs, with the real profile. A caller that matched the old refusal text sees new words.

## 0.16.3 — 06.12.2026

### Fixed

- **Every `sync` indexes the new text for search by meaning, until its time limit, not 600 passages a run.**
  `--embed` is no longer needed and stays accepted. Without the meaning model the sync still saves the pages and
  names `notion models download <model>` instead of failing.
- **Built on @wirecat/cli-core 3.15.5 and @wirecat/cli-base 3.2.10** (were 3.12.0 and 3.2.5). cli-core 3.15.5 is the
  release that embeds on every sync, and it needs cli-base 3.2.8 or newer. `notion meetings sync --meeting` now also
  stores the meeting's files.

## 0.16.2 — 04.12.2026

### Fixed

- **Built on @wirecat/cli-core 3.12.0 and @wirecat/cli-base 3.2.5** (were 3.9.0 and 3.2.4). A sync run by WireCat
  Desktop shows its progress there, and this CLI reads the store after the newest WireCat tools have moved it to
  version 89, so it keeps working beside them.

## 0.16.1 — 03.12.2026

### Fixed

- **Times show in your own time zone, with the offset.** Text and `--compact` lines print a time as
  `2026-01-15 00:30 +01:00` in the computer's zone, not UTC with no mark. A `--json` answer keeps every UTC field,
  such as `last_edited_time`, and adds `last_edited_time_local` beside it, with the zone in `meta.timezone`
  (cli-core 3.9.0, cli-base 3.2.1).
- **The skill's description sends every read and search to `wcat search all`**, even when the question names Notion;
  `notion`'s own search and reads are the fallback when wcat is not installed. In a test, an agent picked a skill by
  its description and never tried wcat.
- **A shorter agent skill.** `skill show` prints the core, the typical flow and the common mistakes in 3.6 KB (was
  7.1 KB); the details are in `notion skill show pages` and `notion skill show sync`. It says to search with
  `wcat search all` first and to use `notion`'s own search when wcat is not installed.
- **`notion --help` lists what you can do** with notion, in eight lines.
- **`databases show --help` names `documents create --from-template`**; it named `--template`, which does not exist.

## 0.16.0 — 30.11.2026

### Added

- **`notion store migrate`, `notion store info` and `notion store recover`.** A search that finds the local store
  behind this build says to run `notion store migrate`, and this CLI had no such command. A damaged store now names
  `notion store recover`.

### Fixed

- **Built on @wirecat/cli-core 3.6.3** (was 3.6.0). A read-only open no longer builds indexes, so the first search
  after an upgrade reads the store as it is.

## 0.15.0 — 30.11.2026

### Fixed

- **Built on @wirecat/cli-core 3.6.0 and @wirecat/cli-base 3.1.4** (were 3.5.1 and 2.1.1).
- **A search never writes to the local store**, so a store this CLI may not write is searched too. A command that
  writes indexes what it stored when it closes the store.
- **`session end` after `session start --credential-storage file` deletes `credentials.json`** when it held the last
  sign-in. It was left behind as `{}`. A file that still holds another profile's sign-in is kept.
- **The release checks keep passing after 2026-12-11.** cli-base 2.x's audit named shared differences due on
  2026-11-27, which cli-base 3.1.4 has reviewed.

## 0.14.0 — 30.11.2026

### Added

- **`notion <profile> meetings sync --query <query>` and `meetings sync --meeting <id>`** keep what `meetings list
  <query>` and `meetings show <id>` read from Notion, the way those commands kept it before. Neither moves the
  position a plain `meetings sync` reads on from. Built on @wirecat/cli-core 3.4.1 (was 3.2.0).

### Changed — may break callers

- **`meetings list` and `meetings show` no longer write to the store.** A meeting the store lacks is shown from
  Notion's answer with `found_in: server`, and its `ref` and `id` are `null`. The answer names the `meetings sync`
  that keeps it.

### Fixed

- **An agent that asks notion to "show a page" finds `documents show`.** `notion_tools_search` now ranks it among the
  first two for "show page". Before, it was not in the first five, because the shared command's help never says
  "page". Only the search knows the word: the command and its help stay the same. Built on @wirecat/cli-core 3.5.1
  (was 3.4.1), which also brings `memories search` the query language (OR, `-word`, `"a phrase"`).

### Security

- **Search by meaning no longer lets ONNX Runtime report to Microsoft** (cli-core 3.4.1, was 3.2.0). Microsoft's ONNX
  Runtime runs the meaning models once a WireCat tool's `models download` placed them. Its usage telemetry is on by
  default: on Linux and macOS it kept a device id and an event queue in
  `~/.cache/Microsoft/DeveloperTools/.onnxruntime/` (macOS:
  `~/Library/Application Support/Microsoft/DeveloperTools/.onnxruntime/`) and sent usage events to Microsoft. notion
  now turns it off before the runtime loads. A folder written before this release stays until you delete it. Measured
  before and after in
  [cli-testing](https://github.com/WireCatLabs/cli-testing/blob/main/performance/search/onnx-telemetry/README.md).

## 0.13.0 — 29.11.2026

### Fixed

- **AI agents get shorter answers from notion over MCP.** `notion_tools_search` returns at most 5 matches, with
  full arguments for the first 2 only; an exact name with `schema: true` gives a command's whole schema. Records an
  agent reads leave out empty fields. The terminal, `--json` and `--full` answers stay the same. `documents show`
  and the other show commands also take `ref` for their reference. Built on @wirecat/cli-core 3.2.0.

## 0.12.0 — 29.11.2026

### Added

- **WireCat Desktop reads the MCP port and the sign-in from notion itself.** The manifest (`notion --wcat-describe`)
  now names the fixed MCP port 8762 and the token sign-in, with the token passed in `WCNOTION_TOKEN` or on stdin.
  Desktop reads them from the tool and keeps its own list only as a fallback. Built on cli-base 1.2.0.

### Fixed

- notion's package is smaller: it no longer carries its own copy of cli-core. Built on @wirecat/cli-core 3.0.0 and
  @wirecat/cli-base 2.1.1. Needed for the WireCat store version 79 (memo became wcat).

## 0.11.0 — 27.11.2026

### Changed — may break callers

- **Built on cli-core 2.0.0.** It brings store version 78: the store calls AI agents `agent` (`agent:<id>`, `type:
  "agent"`) where it said `bot`, and `bot:<id>` now names a sender bot. Once a 2.0 tool opens the store, a 1.x tool
  refuses it, so upgrade every WireCat CLI together. notion's own commands and their JSON do not change.

## 0.10.0 — 26.11.2026

### Changed — may break callers

- **`session start | status | end | list` are cli-core's shared session commands now** (cli-core 1.3.0). A profile
  signed in before keeps its token, with no new sign-in: the keyring entry is the same. `session list` gives each row a
  `state` (`saved`, `missing` or `unknown`). A profile whose sign-in cannot be read, such as a keyring this run cannot
  reach, is listed with `signed_in: null` and `state: "unknown"` and a warning, where the whole list failed before.
  `session status --check` refuses an offline run first, as `session start` does.
- **Built on cli-core 1.3.0.**

## 0.9.0 — 25.11.2026

### Added

- **Keep a local folder of Markdown files and Notion pages the same, both ways.** `mirrors add <page> <folder>` pairs
  a folder with the pages under one Notion page: each page is a file named after its title, and the pages under it are
  in a folder of the same name. `mirrors sync` copies each change to the other side. A deletion goes to the other
  side's trash, and only a page in Notion's trash counts as deleted. Every overwrite keeps the earlier text for
  `keep_versions_for_days` (365 by default). A file changed on both sides is merged line by line, or listed for
  `mirrors conflicts resolve`. `mirrors preview`, `status`, `watch`, `update`, `remove` and `versions list|restore`
  are there too. These are cli-core's shared commands, the same as in ydisk. See [usage](docs/usage.md).

### Changed — may break callers

- **Built on cli-core 1.0.0 and cli-base 1.0.0.** The generated API files read their types from
  `@wirecat/cli-base/codegen/runtime`, and the store types from `@wirecat/cli-core/store/areas`. Store version 73 comes
  with cli-core 1.0: once a 1.0 tool opens the store, a 0.x tool refuses it, so upgrade every WireCat CLI together.
- **Over MCP, a call that names a credential file or a WireCat folder now answers `permission_error`**
  (`access.denied`), checked by cli-core before the command runs. It answered `validation_error` before.

### Fixed

- **The text `documents update` replaces is kept as long as synced versions.** It stayed 30 days. It now follows the
  profile's `keep_versions_for_days`, 365 days by default, the same period as `documents history`.
- **A scheduled agent reads other people's Notion text marked.** In a run locked read-only with a mark
  (`WCNOTION_READ_ONLY=1` and `WCNOTION_UNTRUSTED_MARK`), `documents get` marks the page's Markdown, `folders browse`
  the names, `databases list|show` the titles, descriptions, property names, select options and template names, `rows
  list` the row titles, `comments list` the comment text and its author, and the `api` group's operations every string
  in the raw answer, its keys left as they are. cli-core's shared commands already marked theirs, `mirrors preview` and
  `mirrors conflicts list|show` among them. Outside such a run no answer changes. A marked property name is passed back
  to `rows list --filter` without the markers. Not marked yet: the values in `rows list`'s `properties`, whose keys
  differ in each database.
- **A `--rescan` removes a page or row found in Notion's trash as deleted.** A full walk that read a held page or row
  directly and found it in the trash left it out, so it stayed as no longer visible with its text kept. It now leaves
  as deleted, as the change feed already did. A page Notion no longer finds stays as no longer visible. What was
  under a page or database in the trash is not read, and leaves as no longer visible, as before.

## 0.8.0 — 23.11.2026

### Added

- **A page's text edited in place, at the version an agent read.** `documents get` answers `sha256`, and
  `documents check <page> --expected-fingerprint <sha256>` says whether the page changed since. `documents update
  <page> --payload '[{"old": "Due Friday", "new": "Due Monday"}]' --expected-fingerprint <sha256>` changes only those
  parts, with Notion's `update_content`. A whole `--text` or `--file` takes `--expected-fingerprint` too. The page is
  read again just before the write, and the write is refused when it changed (`mirror.remote-changed`). Notion has no
  conditional write, so an edit landing after that read is not caught. A part whose old text is not on the page once
  is refused with nothing sent, and a part Notion still reports as not matched makes the answer incomplete. Why: an
  agent could only rewrite a whole page, over anyone's newer edit
  ([docs/dev/DESIGN.md](docs/dev/DESIGN.md#writes)).
- **Every text write keeps the text it replaced.** The profile's local versions hold it, and the answer names it
  (`replaced.sha256`, `replaced.kept_at`).
- **Earlier versions of every synced page, and a change log.** `documents history <page>` lists the versions the
  syncs kept, and `--revision <n>` shows one. `changes --since 1d` lists the pages added, changed, deleted or no
  longer visible. `keep_versions_for_days` (365 by default) sets how long they are kept. Both are local reads, so an
  agent gets them over MCP too ([docs/dev/SYNC.md](docs/dev/SYNC.md)).
- **Notion AI meeting notes in WireCat's meetings.** `notion <profile> meetings sync` copies the meeting notes of the
  meetings the token's user attended, with attendees, the AI summary, the notes and the transcript, into the shared
  store beside Zoom calls. `meetings list`, `show`, `transcript`, `summary`, `export` and `people` read them offline,
  and `search all` finds them. A summary Notion writes after the meeting is read at the next sync. Notion documents
  no line format for a transcript, so its lines are kept as written, with no speaker or time. Why: the owner's
  meetings in Notion were not with the others ([docs/dev/DESIGN.md](docs/dev/DESIGN.md#meeting-notes)).
- **A database row is created and changed with typed values.** `documents create --into <database>` adds a row
  with `--title` and `--field Name=Value`. Each value is checked against the database's properties and sent as its
  type takes it: text, number, select, status, multi-select, date or range, checkbox, link, email, phone, people and
  relations. A person is an email address, a user id or `me`. `--from-template default`, a template's id or its name fills
  the row from a template, and the answer says `template_pending: true`, since Notion adds the template's text after
  it answers. `documents update <row> --field Status=Done` changes the values named and keeps the rest. `rows list
  <database> --filter Status=Open --filter "Due<2026-12-01"` lists rows live with their values. `databases show` now
  lists each data source's templates. Why: an agent could add a task to a Notion database only through raw `api`
  calls, with no check of its values ([docs/dev/DESIGN.md](docs/dev/DESIGN.md#rows)).
- **`notion <profile> documents move` and `documents rename` file and name pages.** `move` puts a page under another
  page (`--parent`) or into a database (`--into`). `rename` sets the title of a page or a row. `documents update
  --emoji` and `--cover` set the icon and the cover, or take them away with `none`. Why: moving a page needed a raw
  `api` call ([docs/dev/DESIGN.md](docs/dev/DESIGN.md#moving-and-renaming)).
- **Comments are in the local copy and in search, and the connection's own comments can be fixed.** The sync reads a
  page's open comments with its text and adds them to the page's searchable text, never to its Markdown. A page
  synced before this version is read once more to add them. A connection without the "Read comments" capability
  gets one warning and the rest of the sync goes on. `comments edit` and `comments delete` change or delete a comment
  this connection posted. Notion keeps no deleted comment, so `comments delete` asks first, as `documents delete`
  does, and both answer the comment's earlier text in `previous_text`
  ([docs/dev/SYNC.md](docs/dev/SYNC.md#comments)).

### Changed — may break callers

- **Uses `@wirecat/cli-core` 0.724.0 and `@wirecat/cli-base` 0.130.0**, whose vocabulary has the words of the shared
  `changes` command and the `summary` and `people` views of the shared meetings commands.

### Fixed

- **A page answered with 404 is no longer visible, not deleted.** Notion gives a 404 for a deleted page and for one
  no longer shared with the connection. Such a page leaves lists and search, keeps its text in the local copy, and
  comes back as it was when Notion shows it again. Only a page in Notion's trash counts as deleted.
- cli-core 0.720.0 (was 0.718.0), cli-base 0.126.1 (was 0.125.0).

## 0.7.0 — 21.11.2026

### Added

- **`wirecat.config.ts` describes the sync's source.** The config names the account, every Notion call the sync
  sends, the API version and both paces. cli-core reads the calls through the same request path as `notion api`.
  Before, these were code over Notion's SDK. A page synced before authors were saved is now read again by cli-core's
  engine, at most 50 a sync, not through a marked version. The same pages are read, with the same limits. One error
  changed: a token whose answer names no workspace now fails with cli-core's `source.no-account`, not
  `notion.no-workspace`. Why: attio and linear already build their sources from a config, and a new documents CLI can
  now do the same ([docs/dev/SYNC.md](docs/dev/SYNC.md#where-the-requests-come-from)).

## 0.6.0 — 19.11.2026

### Added

- **`notion <profile> account remove` signs a profile out and forgets it on this computer.** It forgets the Notion
  token, the profile's settings, its chosen pages and its sync checkpoint. `--keep-data` leaves the copied pages in the
  store, where search still finds them; `--delete-data` deletes them. It asks first, or takes `--yes`; `--dry-run` lists
  what it would remove. Why: WireCat Desktop removes an account with this command, and notion could only sign out with
  `session end`. The token itself stays valid at Notion: revoke it on Notion's integrations page.

### Changed — may break callers

- **The MCP Registry entry asks which profiles to serve.** It started `mcp serve --profiles all`, so a client that
  installed the server from the registry reached every account on the computer without the owner choosing. Now
  `--profiles` is a required argument with the example `personal`: the client asks for one profile, a
  comma-separated list or `all`. Why: a CLI never picks an account for the owner
  ([WC-MCP-9](https://github.com/WireCatLabs/cli-base/blob/main/docs/standards/mcp.md#wc-mcp-9--a-server-serves-the-profiles-it-is-told-with-one-connection-for-each)). Watch for: a client set up from the old entry keeps `--profiles all` until it is set up again; a
  server added by hand or with `mcp config` does not change.

### Fixed

- **Pages synced before 0.5.0 get their authors and last editors as people without a rescan.** A plain `sync` now
  reads such pages again, 50 a run, and links them to the people who wrote and last edited them. It also does this
  for pages read before the connection could read email addresses, once a sync has seen that it can. It reads no
  other page again. Before, a page got its people only once someone edited it.
- **A first sync reads each Notion page once instead of three times.** The walk asked Notion for each page's kind,
  and every page read asked again for its parent page. notion now keeps what one run has already seen, also from the
  walk and the plan an earlier run saved. A page with 60 pages under it took 182 page requests and now takes 61, which
  counts under Notion's limit of about three requests a second.
- **`api` is cli-core's shared group, as in attio, linear and hubspot.** The commands, their names and their keys stay
  the same: each write asks or refuses by `api.<operation>`, and a call that deletes, by its method or its body, also
  by `documents.delete`. Which calls delete now comes from the generated manifest, plus four body rules notion keeps
  itself. A fix to the group in cli-core now reaches notion with a version bump.
- cli-core 0.707.0 (was 0.687.0), cli-base 0.124.0 (was 0.109.0).

## 0.5.0 — 17.11.2026

### Fixed

- **A search hit from Notion names `notion` and the profile.** `memo search` and `search all` showed a Notion page as
  `provider: notes` with the store's account number, and the tree label showed raw ids, because notion never said
  which account its profile is. A sync now records it through cli-core's documents engine.
- **The workspace root and databases stay out of search.** They are catalog entries, not pages: word search, meaning
  search and memo's digest showed them with an empty excerpt, and `documents show` could not open them.
- **An agent's `relationships add` is saved.** It is written unconfirmed for the owner, who confirms it by adding the
  same relationship or rejects it by removing it. It used to write nothing.
- **A sync cut inside Notion's own pass says to sync again.** When a slow listing reached the deadline, its cursor
  waited on the sync's pending plan, where notion did not look: the answer said `complete: false` with no step to run
  next, and `status` gave a total as if the pass were planned. notion now reads that cursor too.
- cli-core 0.687.0 (was 0.680.0), cli-base 0.109.0 (was 0.106.0).
- Sync now saves a page's creator and last editor as people in the shared store, with their names and email addresses
  from Notion, and links the page to them as `owner` and `last-editor`. An email address joins them to the person who
  already has it, so a person's context shows the Notion pages they wrote or edited. This needs the connection's
  capability to read user information including email addresses; without it the authors are kept by Notion id, and
  `sync` and `doctor` say so. A page synced before this gets its authors when it next changes.
- `identities link <page> <notion-id> person:<uid>` works: it no longer fails because the Notion user was not in the
  store, and it moves every synced page's link from that user to the person.

## 0.4.0 — 16.11.2026

### Added

- `comments list`, `comments create` and `comments reply` read and write the comments on a Notion page, live.
  `comments list` shows only unresolved comments, as Notion's API gives no others. A comment's text never reaches a
  run record. See [Comments and files](docs/dev/DESIGN.md#comments-and-files).
- `files upload <file> --parent <page>` uploads a file and adds it to the end of a page as an image, video, audio, PDF
  or file block. A file over 20 MB goes in parts of 10 MB. Only a regular file is sent, as with `--file`.
- Each write checks its own permission (`comments.create`, `files.upload`) and the `api` operations it sends, and
  takes `--dry-run`.

### Changed — may break callers

- `folders browse` pages: `--limit` (100 by default) and `--cursor` from `page.next_cursor`. At the top of the
  workspace it reads Notion's search one page at a time instead of all of it, so a large workspace answers within a
  minute. Each item now says where it sits (`parent`, null at the top) and whether sync already copies it as `added`,
  the field drive's `folders browse` uses, in place of `chosen`. A database lists nothing inside, as its rows are not
  folders. When Notion's search was cut at 10,000 results, the answer says so in `missing`.

### Fixed

- On Windows, `files upload` and `--file` refuse a link to a file too. Windows has no `O_NOFOLLOW`, so the link was
  followed there.

## 0.3.0 — 16.11.2026

### Added

- `documents create`, `documents update`, `documents delete` and `documents restore` write Notion pages. `create`
  makes a page under another page from Markdown, `update` replaces a page's text, `delete` moves a page to Notion's
  trash and asks first, and `restore` brings it back. An update that would delete a child page or database is refused
  unless `--allow-deleting-content` is given, and then it asks as a delete does. Every write goes through the
  profile's permissions and the write journal, answers with an `operation_id`, and is previewed with `--dry-run`.
  A raw `api` call that deletes, trashes, erases or archives content, or removes a database property, now asks as
  `documents delete` does, so `documents.delete` set to `deny` stops it too, also for an `agent-batch` call with a
  delete in it. `--file` reads only a regular file, never a link, one under `/proc`, `/sys` or `/dev`, nor a
  credential file. See
  [Writes](docs/dev/DESIGN.md#writes).

### Fixed

- The [install page](docs/installation.md#sign-in) shows how to sign in with `session start`.
- `bin/notion-live` reads the token from the keyring service that `NOTION_LIVE_KEYRING_SERVICE` names. When it is
  unset, the service stays `notion-live`.
- A plain `sync` removes the rows of a data source that was taken out of its database. Before, they stayed in the
  local copy until `sync --rescan`. When Notion will not show the database (403), the rows stay.

### Security

- cli-core 0.680.0 and cli-base 0.106.0. cli-core now refuses files under `/proc`, `/sys` and `/dev` itself, so
  `--file` uses its check instead of notion's own. `--file` still opens the file once, never through a link, and
  checks the file it opened.

## 0.2.0 — 16.11.2026

### Added

- `notion <profile> sync` copies Notion pages, pages under pages, databases and their rows into WireCat's shared
  store, under provider `notion`. Without a chosen folder it copies everything the token sees. `--limit` bounds one
  run and `--rescan` walks everything again. A page or database Notion would not give is named in `meta.issues` and
  in the answer's `warnings`, and the answer says `meta.complete: false` and exits 0. A walk too long for one run
  stops in time and the next sync goes on; there is no cap on the chosen folders' size. A block inside a page whose
  children Notion will not give (a synced block whose original is not shared) is skipped with a warning. A page or
  database Notion answers 403 for is kept as it was; only a 404 or the trash removes it. A block Notion refuses in a
  page's Markdown, or a data source it will not query, is left out with a warning and the rest syncs. See
  [the sync](docs/dev/SYNC.md).
- A sync runs up to 15 minutes in a terminal and 45 seconds over MCP, unless `--timeout` sets another time
  (cli-core 0.671.0). It stops before its deadline, in the hourly pass and the daily walk alike, one request at a
  time: it saves where it stopped, answers `complete: false` and names `sync` as the next step. A page's child
  pages come from its listing, 100 a request. A `--timeout` too short to keep anything fails with `timeout` and
  reason `notion.timeout-too-short`. See [the sync](docs/dev/SYNC.md).
- One Notion connection is one profile: `session start` and `sync` refuse a connection another signed-in profile
  uses, and a profile synced from one connection refuses a token of another. A profile signed in by `WCNOTION_TOKEN`
  counts too. See [sign-in](docs/dev/DESIGN.md).
- Pages under pages, and a page as a chosen folder, now sync: 0.1.0 said they were not done yet.
- `folders add|list|browse|remove` narrow the sync to chosen pages and databases. `folders browse` lists one level
  live from Notion. Removing the last folder says that the next sync copies the whole workspace again. Over MCP,
  `folders add` goes through the write tool.
- `status`, `documents list|show|export|context|add`, `search` (Lucene syntax, offline), `catalog`, `tags`,
  `relationships`, `notes`, `memories`, `facts` and `identities`: cli-core's shared documents commands over the
  local copy. `documents add` keeps one page, read live, among the sources added by hand.

### Fixed

- A first sync of a big database, or of a page with many children, moves on in every run, also over MCP's 45 seconds:
  the sync lists a folder a page at a time and goes on where it stopped (cli-core's `childrenPage`). Before, a database
  of more than about 12,000 rows stopped the first sync over MCP at the same step every run. See
  [the sync](docs/dev/SYNC.md).
- Database queries keep to Notion's documented limit of about 3 requests a second, not 60 a minute. See
  [the design](docs/dev/DESIGN.md).
- `folders browse --parent` and the synced copy give a page under a page its link, in Notion's own form
  `https://app.notion.com/p/{page-id}`, instead of an empty `url`. See [the sync](docs/dev/SYNC.md).

## 0.1.0 — 15.11.2026

### Added

- Started from `@wirecat/cli-template` 0.24.0.
- **`api`: the whole public Notion API, one command per operation.** The 61 operations of Notion's
  [OpenAPI document](https://developers.notion.com/openapi.json) are commands, `notion personal api retrieve-a-page
  --page-id …`, each with its own permission key, `api.<operation>`. `api list` and `api show <operation>` read the
  saved document without calling Notion. Every request carries `Notion-Version` 2026-03-11, so no command asks for
  it. An operation that deletes asks first at a terminal; over MCP `ask` goes ahead, so set its key to `deny` to stop
  an agent. `--dry-run` sends nothing. The OAuth token operations and the two file uploads are not offered: the first
  sign in with the connection's client secret and carry tokens, the second send multipart bodies. The checks accept
  slightly more than Notion does: any JSON value is untyped, and three bounds (`exclusiveMinimum`, `exclusiveMaximum`,
  `maxProperties`) are dropped in six places, so Notion itself refuses what breaks them.
  [Coverage](docs/dev/API_COVERAGE.md).
- `session start | status | end | list` with a Notion personal access token or an internal connection's token,
  checked with Notion and kept in the keyring as `token:<profile>`; the account is the workspace and the token's bot.
- `documents get` reads one page live as Markdown, fills a long page's missing parts, and cuts the signature from
  Notion's signed file links. A page that is still not whole answers `meta.complete: false` and exits non-zero.
- `databases list` and `databases show`: the databases the token sees, and each data source's id and properties.
- Requests are paced below Notion's limit, with a slower pace for data source queries, and a refused request is
  waited out for Notion's `Retry-After`; a connection Notion has blocked is not retried.
- The environment variables start with `WCNOTION_` (`WCNOTION_TOKEN`, `WCNOTION_PROFILE`), not `NOTION_`: Notion's own
  MCP server reads `NOTION_TOKEN`, and a token set for it must not sign this tool in.
- An incremental sync source for Notion, ready for cli-core's sync engine: it reads changes since a time mark with
  an overlap, queries every database in scope, walks everything once a day, and removes a page only after Notion
  confirms it is gone. Large databases are read whole, past Notion's 10,000-row query cap. One item Notion refuses
  is left out with a warning, and a sync cut short goes on next time. Not yet: pages under pages, and a page as a
  chosen folder, which wait for cli-core. See [the sync](docs/dev/SYNC.md).
