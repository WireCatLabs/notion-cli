### Fixed

- **A shorter agent skill.** `skill show` prints the core, the typical flow and the common mistakes in 3.6 KB (was
  7.1 KB); the details are in `notion skill show pages` and `notion skill show sync`. It says to search with
  `wcat search all` first and to use `notion`'s own search when wcat is not installed.
- **`notion --help` lists what you can do** with notion, in eight lines.
- **`databases show --help` names `documents create --from-template`**; it named `--template`, which does not exist.
