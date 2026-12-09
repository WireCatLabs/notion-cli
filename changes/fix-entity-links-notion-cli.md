### Fixed

- **`catalog search person:` finds a page by its creator or last editor.** The catalog got no people from Notion, so
  a `person:` search found nothing, though `documents list person:` did. Once a sync has read a page, its catalog
  entry names the creator and last editor by name, email and Notion id; a bot is left out. A page with pages under it
  keeps those names when a later sync or `catalog import` files it from the listing again. People properties of a
  database row (Owner, Assignee) are still row data, not authors.
