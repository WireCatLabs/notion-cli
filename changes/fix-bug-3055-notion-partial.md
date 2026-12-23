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
- An error of a mirrored folder (two pages of one name, a file that is not Markdown, a page with pages under it) and of
  a damaged sync position carries its own reason. Before, it carried only the general reason of its code.
