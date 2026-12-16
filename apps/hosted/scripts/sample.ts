import { writeFile } from "node:fs/promises"
import { createArchiveZip } from "@confluenceditch/archive"
import { capturePages, ConfluenceClient } from "@confluenceditch/confluence"
import { demoFetch } from "@confluenceditch/confluence/demo"

// Build the public download entirely from the bundled example, without account or network access.
const client = new ConfluenceClient({
  siteUrl: "https://sample.atlassian.net",
  email: "sample@example.invalid",
  token: "synthetic-not-a-token",
}, demoFetch)
const account = await client.authenticate()
const space = (await client.spaces()).data[0]
const pages = (await client.pages(space.id)).data
const archive = await capturePages({
  client, space, pages, accountId: account.accountId, mode: "demo",
  captureId: "sample-export", organizationId: "sample-workspace",
  includeAttachments: true, signal: new AbortController().signal, onProgress() {},
})
await writeFile(new URL("../public/sample.zip", import.meta.url), await createArchiveZip(archive))
