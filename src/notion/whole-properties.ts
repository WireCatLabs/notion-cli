import { isItemError } from "./errors.js"
import type { NotionPage, NotionPropertyItem, NotionPropertyValue, NotionReads } from "./reads.js"

/** Notion gives a page at most 25 references of a property ([property values](https://developers.notion.com/reference/property-value-object)). */
const MOST_IN_PAGE = 25

const isCut = (value: NotionPropertyValue) =>
  value.type === "relation"
    ? value.has_more === true
    : // People say nothing of the rest, only that more than 25 "may be omitted".
      value.type === "people" && value.people.length >= MOST_IN_PAGE

/**
 * A page's properties with every reference of its relations and people, read on their own where the page cut them.
 * `partly` hears of a property Notion would not give whole; it keeps what the page carried.
 */
export const wholeProperties = async (
  reads: Pick<NotionReads, "pageProperty">,
  page: Pick<NotionPage, "id" | "properties">,
  partly: (property: string) => void,
): Promise<NotionPage["properties"]> => {
  const whole = { ...page.properties }
  for (const [name, value] of Object.entries(page.properties)) {
    if (!isCut(value) || value.id === undefined) continue
    const items: NotionPropertyItem[] = []
    let cursor: string | undefined
    try {
      do {
        const found = await reads.pageProperty(page.id, value.id, cursor)
        for (const item of found.results) items.push(item)
        cursor = found.has_more ? (found.next_cursor ?? undefined) : undefined
      } while (cursor)
    } catch (error) {
      if (!isItemError(error)) throw error
      partly(name)
      continue
    }
    if (value.type === "relation") {
      const relation = items.flatMap((item) => (item.type === "relation" ? [item.relation] : []))
      whole[name] = { ...value, relation, has_more: false }
    } else if (value.type === "people")
      whole[name] = { ...value, people: items.flatMap((item) => (item.type === "people" ? [item.people] : [])) }
  }
  return whole
}
