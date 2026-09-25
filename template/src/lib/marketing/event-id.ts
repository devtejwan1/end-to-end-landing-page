export interface EventIdInput {
  siteId: string;
  name: string;
  idempotencyKey: string;
}

/** Same inputs always yield the same id for browser and server deduplication. */
export async function createEventId(input: EventIdInput): Promise<string> {
  const material = [input.siteId.trim(), input.name.trim(), input.idempotencyKey.trim()].join("\u001f");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(material));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}
