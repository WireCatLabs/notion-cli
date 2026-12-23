import { CliError } from "@wirecat/cli-base"
import type { SourceContent } from "@wirecat/cli-core/documents"
import { withoutSignedLinks } from "../notion/links.js"
import type { NotionPage, NotionReads } from "../notion/reads.js"
import { wholeProperties } from "../notion/whole-properties.js"
import { pageComments } from "./comments.js"
import type { NotionFile, NotionSourceOptions } from "./files.js"
import { frontMatter, frontMatterLines } from "./front-matter.js"
import { pageText } from "./markdown.js"
import { pagePeople } from "./users.js"

/** One page read whole for the local copy: its text, values, people and comments. `fileOf` gives it its place. */
export const pageContent = (
  reads: NotionReads,
  options: Pick<NotionSourceOptions, "warn" | "userAccess">,
  fileOf: (page: NotionPage) => Promise<NotionFile>,
) => {
  const warn = options.warn ?? (() => undefined)
  const authors = pagePeople(reads, warn, options.userAccess)

  const discussionOf = pageComments(reads, warn)

  return async (id: string, maxChars?: number): Promise<SourceContent<NotionFile>> => {
    const found = await reads.retrievePage(id)
    if (found.in_trash) throw new CliError("not_found", "the page is in Notion's trash")
    const properties = await wholeProperties(reads, found, (name) =>
      warn({ id, code: "provider_error", reason: "notion.truncated", message: `only 25 of ${name} were kept` }),
    )
    const page = { ...found, properties }
    const file = await fileOf(page)
    const body = await pageText(reads.pageMarkdown, id, (block, code) => {
      if (code === "permission_error")
        warn({
          id: block,
          code,
          reason: "notion.left-out",
          message: `a block of page ${id} was left out of its text: the token may not read it`,
        })
    })
    if (body.cut)
      warn({ id, code: "provider_error", reason: "notion.truncated", message: "Notion gave only part of the page" })
    const fields = frontMatter(properties)
    const discussion = await discussionOf(id)
    const searchable = [file.name, ...frontMatterLines(fields), body.markdown, discussion.text]
      .filter(Boolean)
      .join("\n\n")
    if (maxChars !== undefined && searchable.length > maxChars)
      throw new CliError("validation_error", "the page is longer than the text limit", {
        reason: "source.text-limit",
        text_limit: maxChars,
      })
    const metadata: NotionFile = {
      ...file,
      providerMetadata: {
        ...file.providerMetadata,
        frontMatter: fields,
        people: await authors.people(page),
        authors: authors.access(),
        ...(body.cut ? { truncated: true as const } : {}),
        ...(body.missing ? { missingBlocks: body.missing } : {}),
        comments: discussion.comments,
      },
    }
    return { metadata, markdown: body.markdown, text: withoutSignedLinks(searchable).text, tabs: [] }
  }
}
