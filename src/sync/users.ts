import { isCliError } from "@wirecat/cli-base"
import { isItemError } from "../notion/errors.js"
import type { NotionPage, NotionReads, NotionUser, NotionUserDetail } from "../notion/reads.js"
import type { NotionIdentity, NotionMetadata, SyncWarning, UserAccess } from "./files.js"

const CAPABILITY = "give the connection the capability to read user information including email addresses"
const NAMED = "authors, editors and people in people properties"

/**
 * The users a page's people properties name, each with `property:<name>` for its role. A people property may name a
 * group too, which is no one (https://developers.notion.com/reference/page-property-values#people).
 */
export const propertyUsers = (page: Pick<NotionPage, "properties">): { user: NotionUser; role: string }[] =>
  Object.entries(page.properties).flatMap(([name, value]) =>
    value.type === "people"
      ? value.people.filter((user) => user.object === "user").map((user) => ({ user, role: `property:${name}` }))
      : [],
  )

/** Who a listed page names, by Notion id alone: its creator, last editor and its people properties' people. */
export const listedPeople = (
  page: Pick<NotionPage, "created_by" | "last_edited_by" | "properties">,
): Pick<NotionMetadata, "createdBy" | "lastEditedBy" | "propertyPeople"> => {
  const propertyPeople = propertyUsers(page).map(({ user, role }) => ({ id: user.id, role }))
  return {
    ...(page.created_by ? { createdBy: page.created_by.id } : {}),
    ...(page.last_edited_by ? { lastEditedBy: page.last_edited_by.id } : {}),
    ...(propertyPeople.length ? { propertyPeople } : {}),
  }
}

/**
 * A page's creator and last editor with their names and email addresses, as `GET /v1/users/{id}` gives them, and the
 * people its people properties name. Each user is asked once per run; after a 403 no one is asked again, and every
 * author is kept by Notion id only (https://developers.notion.com/reference/get-user).
 */
export const pagePeople = (
  reads: Pick<NotionReads, "retrieveUser">,
  warn: (warning: SyncWarning) => void,
  onAccess?: (access: UserAccess) => void,
) => {
  const users = new Map<string, Promise<NotionUserDetail | undefined>>()
  let access: UserAccess | undefined
  const learned = (found: UserAccess) => {
    if (access) return
    access = found
    onAccess?.(found)
    if (found === "none")
      warn({
        code: "permission_error",
        reason: "notion.no-user-information",
        message: `${NAMED} are kept by Notion id only: ${CAPABILITY}`,
      })
    else if (found === "names")
      warn({
        code: "permission_error",
        reason: "notion.no-user-email",
        message: `${NAMED} are kept without email addresses, so they are not matched to people: ${CAPABILITY}`,
      })
  }
  const userOf = (id: string) => {
    if (access === "none") return Promise.resolve(undefined)
    let found = users.get(id)
    if (!found) {
      found = reads.retrieveUser(id).then(
        (user) => {
          if (user.type === "person") learned(user.person?.email ? "emails" : "names")
          return user
        },
        (error: unknown) => {
          if (isCliError(error) && error.code === "permission_error") learned("none")
          else if (!isItemError(error)) {
            users.delete(id)
            throw error
          }
          return undefined
        },
      )
      users.set(id, found)
    }
    return found
  }

  const people = async (page: NotionPage): Promise<NotionIdentity[]> => {
    const found = new Map<string, NotionIdentity>()
    const add = (user: NotionUser | undefined, role: string, detail?: NotionUserDetail) => {
      if (!user) return
      const name = detail?.name ?? user.name
      const email = detail?.person?.email
      found.set(`${role}:${user.id}`, {
        id: user.id,
        ...(name ? { name } : {}),
        ...(email ? { email } : {}),
        ...(detail?.type === "bot" ? { bot: true } : {}),
        role,
      })
    }
    add(page.created_by, "author", page.created_by && (await userOf(page.created_by.id)))
    add(page.last_edited_by, "editor", page.last_edited_by && (await userOf(page.last_edited_by.id)))
    for (const { user, role } of propertyUsers(page)) add(user, role, (await userOf(user.id)) ?? user)
    return [...found.values()]
  }
  // A read that asked about no one (no author, or every author gone) learned all there was to learn.
  return { people, access: (): UserAccess => access ?? "emails" }
}
