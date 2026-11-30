### Added

- **`notion store migrate`, `notion store info` and `notion store recover`.** A search that finds the local store
  behind this build says to run `notion store migrate`, and this CLI had no such command. A damaged store now names
  `notion store recover`.

### Fixed

- **Built on @wirecat/cli-core 3.6.3** (was 3.6.0). A read-only open no longer builds indexes, so the first search
  after an upgrade reads the store as it is.
