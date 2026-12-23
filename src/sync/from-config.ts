import type { ServiceApiCall } from "@wirecat/cli-core"
import { documentSourceFromManifest } from "@wirecat/cli-core/documents"
import { API } from "../config.js"
import { SOURCE } from "../generated/wirecat-config.js"
import { manifestPort, type PropertyRead } from "../notion/port.js"
import type { NotionSource } from "./browse.js"
import type { NotionFile, NotionSourceOptions, UserAccess } from "./files.js"
import { notionSource } from "./source.js"

const ACCESS_RANK: Record<UserAccess, number> = { none: 0, names: 1, emails: 2 }

export interface NotionConfigSourceOptions extends NotionSourceOptions {
  /** Notion's clock, from the Date header of its latest answer (`notionClock`). */
  serverTime?: () => number | undefined
}

/**
 * The sync's source as wirecat.config.ts describes it: the account and every request from the calls it names, the
 * rest as hooks. The resumable pass, the block tree and a row's container are Notion's own and stay code here.
 */
export const notionSourceFromConfig = (call: ServiceApiCall, options: NotionConfigSourceOptions = {}): NotionSource => {
  const { serverTime, ...rest } = options
  const property: PropertyRead = (path, cursor) =>
    call("retrieve-a-page-property", {
      path,
      query: { page_size: "100", ...(cursor ? { start_cursor: cursor } : {}) },
      headers: {},
      fields: {},
    })
  return documentSourceFromManifest<NotionFile>(SOURCE, {
    api: API.manifest,
    call,
    hooks: ({ read, base }) => ({
      ...notionSource(manifestPort(read, property, serverTime), rest),
      // Only a page or a row has authors and comments. One read with less user information than the connection gives
      // now is read again too, so its people are linked once the owner grants email addresses, and so is one read
      // before the sync kept comments.
      reread: (saved) => {
        const { kind, authors, comments, people, propertyPeople } = saved.metadata.providerMetadata
        if (kind !== "page" && kind !== "row") return false
        if (base.reread?.(saved) || comments === undefined) return true
        const access = options.access?.()
        // A row read before people properties' people were linked has them as text only; one read links them. Without
        // email addresses the read would link no one, and each costs several calls, so only then.
        if (!propertyPeople && access === "emails" && people?.some((person) => person.role.startsWith("property:")))
          return true
        return authors !== undefined && access !== undefined && ACCESS_RANK[authors] < ACCESS_RANK[access]
      },
    }),
  }) as NotionSource
}
