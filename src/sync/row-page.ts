import type { NotionReads } from "../notion/reads.js"
import type { RowPosition } from "./cursor.js"

/** Notion's most per page ([pagination](https://developers.notion.com/reference/pagination)). */
export const PAGE_SIZE = 100

/** One page of a data source's rows, oldest first: created from `after` on, and edited since `since`. */
export const rowPage = (reads: NotionReads, source: string, { after, start }: RowPosition, since: string | null) => {
  const filters = [
    ...(since ? [{ timestamp: "last_edited_time" as const, last_edited_time: { on_or_after: since } }] : []),
    ...(after ? [{ timestamp: "created_time" as const, created_time: { on_or_after: after } }] : []),
  ]
  const filter = filters.length > 1 ? { and: filters } : filters[0]
  return reads.queryDataSource(source, {
    ...(filter ? { filter } : {}),
    sorts: [{ timestamp: "created_time", direction: "ascending" }],
    page_size: PAGE_SIZE,
    ...(start ? { start_cursor: start } : {}),
  })
}
