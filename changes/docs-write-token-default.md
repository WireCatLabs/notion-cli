### Fixed

- **The sign-in steps ask for a connection that can write.** `notion` reads and writes by default, but the steps for
  an internal connection advised read capabilities only, so an agent could not change a page the tool allowed it to.
  They now ask for Read content, Update content and Insert content, plus the comment capabilities, and say how to keep
  the tool read only: `notion config set writes off`, Desktop's "Allow changes" switch, or a connection with only the
  read capabilities. Desktop's sign-in text says the same.
