const MASK = "██████";

export type IdentityFields = {
  handle?: string | null;
  displayName?: string | null;
  profileUrl?: string | null;
};

const HTML_TAGS = /<\/?(?:b|strong|i|em|u|s|code|pre|a|br)\b[^>]*>/gi;

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&#x27;": "'",
  "&nbsp;": " ",
};

export function stripHtml(input: string): string {
  return input.replace(HTML_TAGS, " ");
}

export function decodeEntities(input: string): string {
  return input.replace(/&(?:amp|lt|gt|quot|#39|#x27|nbsp);/g, (m) => ENTITIES[m] ?? m);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function replaceAllCI(haystack: string, needle: string): string {
  if (!needle) return haystack;
  return haystack.replace(new RegExp(escapeRegExp(needle), "gi"), MASK);
}

/**
 * Removes every trace of the source trader's identity from a post before it is
 * shown to a player. Returns null when the text cannot be masked safely, so the
 * caller drops the card instead of leaking.
 */
export function redactIdentity(text: string, identity: IdentityFields): string | null {
  const handle = identity.handle?.trim() ?? "";
  const name = identity.displayName?.trim() ?? "";

  let out = decodeEntities(stripHtml(text));

  if (identity.profileUrl) out = replaceAllCI(out, identity.profileUrl);
  if (handle) {
    out = replaceAllCI(out, `t.me/${handle}`);
    out = replaceAllCI(out, `x.com/${handle}`);
    out = replaceAllCI(out, `twitter.com/${handle}`);
    out = replaceAllCI(out, `@${handle}`);
    if (handle.length >= 4) out = replaceAllCI(out, handle);
  }
  if (name.length >= 3) out = replaceAllCI(out, name);

  out = out
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const visible = out.replace(/█/g, "").replace(/\s+/g, "");
  if (visible.length < 40) return null;

  const lower = out.toLowerCase();
  if (handle) {
    if (lower.includes(`@${handle.toLowerCase()}`)) return null;
    const bare = new RegExp(`(^|[^a-z0-9_])${escapeRegExp(handle.toLowerCase())}($|[^a-z0-9_])`);
    if (bare.test(lower)) return null;
  }
  if (name.length >= 3 && lower.includes(name.toLowerCase())) return null;

  return out;
}
