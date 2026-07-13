const DEFAULT_API_URL = "https://api.t.ly/api/v1/link/shorten";

export function optional(value) {
  const normalized = String(value ?? "").trim();
  return normalized === "" ? undefined : normalized;
}

export function errorMessage(data, status) {
  if (typeof data === "string" && data.trim() !== "") {
    return data.trim();
  }

  if (data && typeof data === "object") {
    if (typeof data.message === "string") return data.message;
    if (typeof data.error === "string") return data.error;

    const firstValidationError = Object.values(data.errors ?? {})
      .flat()
      .find((message) => typeof message === "string");

    if (firstValidationError) return firstValidationError;
  }

  return `T.LY API request failed with status ${status}.`;
}

export async function createShortLink(options, fetchImpl = globalThis.fetch) {
  if (typeof fetchImpl !== "function") {
    throw new Error("This action requires a Node.js runtime with fetch support.");
  }

  const apiToken = optional(options.apiToken);
  const longUrl = optional(options.longUrl);

  if (!apiToken) throw new Error("A T.LY API token is required.");
  if (!longUrl) throw new Error("A destination URL is required.");

  try {
    new URL(longUrl);
  } catch {
    throw new Error("The destination must be a valid absolute URL.");
  }

  const body = {
    long_url: longUrl,
    domain: optional(options.domain),
    short_id: optional(options.shortId),
    description: optional(options.description),
    expire_at_datetime: optional(options.expireAtDatetime),
  };

  if (typeof options.publicStats === "boolean") {
    body.public_stats = options.publicStats;
  }

  for (const key of Object.keys(body)) {
    if (body[key] === undefined) delete body[key];
  }

  const response = await fetchImpl(options.apiUrl ?? DEFAULT_API_URL, {
    method: "POST",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${apiToken}`,
      "Content-Type": "application/json",
      "User-Agent": "tly-github-action/1.0",
    },
    body: JSON.stringify(body),
  });

  const raw = await response.text();
  let data = raw;

  if (raw !== "") {
    try {
      data = JSON.parse(raw);
    } catch {
      // Preserve non-JSON error responses so callers get the useful message.
    }
  }

  if (!response.ok) {
    throw new Error(errorMessage(data, response.status));
  }

  if (!data || typeof data !== "object" || typeof data.short_url !== "string") {
    throw new Error("T.LY returned a successful response without a short_url.");
  }

  return data;
}
