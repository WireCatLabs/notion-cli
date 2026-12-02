### Fixed

- **The skill's description sends every read and search to `wcat search all`**, even when the question names Notion;
  `notion`'s own search and reads are the fallback when wcat is not installed. In a test, an agent picked a skill by
  its description and never tried wcat.
