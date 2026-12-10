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
