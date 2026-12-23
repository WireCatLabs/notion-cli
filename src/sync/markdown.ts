import { type CliError, isCliError } from "@wirecat/cli-base"
import { withoutSignedLinks } from "../notion/links.js"
import type { NotionPageMarkdown } from "../notion/reads.js"

const UNKNOWN_TAG = /<unknown\b[^>]*\/>/g
const bare = (id: string) => id.replaceAll("-", "").toLowerCase()
/** Notion lists at most 100 unknown blocks, so a cut answer with none, or with a full list, may lack more. */
export const MOST_UNKNOWN = 100
export const cutShort = ({ truncated, unknown_block_ids: unknown }: Omit<NotionPageMarkdown, "markdown">) =>
  truncated && (unknown.length === 0 || unknown.length >= MOST_UNKNOWN)
/** A truncated page names at most 100 unknown blocks per answer; their subtrees can be truncated again. */
const MAX_DEPTH = 3

export interface PageText {
  markdown: string
  /** Blocks Notion would not give: not shared with this token, or still truncated after the re-fetches. */
  missing: number
  /** Notion cut the text and the re-fetches did not bring all of the rest. */
  cut: boolean
}

type ReadMarkdown = (id: string) => Promise<NotionPageMarkdown>

/** A block left out of the text: unshared (404), or one the token may not read (403). */
export type SkippedBlock = (id: string, code: CliError["code"]) => void

const expand = async (
  read: ReadMarkdown,
  answer: NotionPageMarkdown,
  depth: number,
  skipped: SkippedBlock,
): Promise<PageText> => {
  const { markdown, unknown_block_ids: unknown } = answer
  let cut = cutShort(answer)
  if (!unknown.length) return { markdown, missing: 0, cut }
  if (depth >= MAX_DEPTH) return { markdown, missing: unknown.length, cut: true }
  let missing = 0
  const parts = new Map<string, string>()
  for (const id of unknown) {
    try {
      const inner = await expand(read, await read(id), depth + 1, skipped)
      parts.set(bare(id), inner.markdown)
      missing += inner.missing
      cut ||= inner.cut
    } catch (error) {
      // Notion's list mixes truncated blocks with unshared ones, and only the re-fetch tells them apart. The page
      // itself was read, so its failure must not leave this function: the sync would hold it, or drop it, for good.
      if (!isCliError(error) || (error.code !== "not_found" && error.code !== "permission_error")) throw error
      skipped(id, error.code)
      missing++
    }
  }
  const placed = new Set<string>()
  const replaced = markdown.replace(UNKNOWN_TAG, (tag) => {
    const flat = bare(tag)
    for (const [id, part] of parts)
      if (flat.includes(id)) {
        placed.add(id)
        return part
      }
    return tag
  })
  const loose = [...parts].flatMap(([id, part]) => (placed.has(id) ? [] : [part]))
  return { markdown: [replaced, ...loose].join("\n\n"), missing, cut }
}

export const pageText = async (
  read: ReadMarkdown,
  id: string,
  skipped: SkippedBlock = () => undefined,
): Promise<PageText> => {
  const full = await expand(read, await read(id), 0, skipped)
  return { ...full, markdown: withoutSignedLinks(full.markdown).text }
}
