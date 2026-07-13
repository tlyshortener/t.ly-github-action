import assert from "node:assert/strict";
import test from "node:test";
import { createShortLink, errorMessage } from "../src/tly.js";

test("creates a short link with bearer authentication", async () => {
  let request;
  const fetchImpl = async (url, options) => {
    request = { url, options };
    return new Response(
      JSON.stringify({ short_url: "https://t.ly/abc", short_id: "abc" }),
      { status: 201, headers: { "content-type": "application/json" } },
    );
  };

  const result = await createShortLink(
    {
      apiToken: "secret-token",
      longUrl: "https://example.com/article",
      description: "Release notes",
      publicStats: true,
    },
    fetchImpl,
  );

  assert.equal(result.short_url, "https://t.ly/abc");
  assert.equal(request.url, "https://api.t.ly/api/v1/link/shorten");
  assert.equal(request.options.headers.Authorization, "Bearer secret-token");
  assert.deepEqual(JSON.parse(request.options.body), {
    long_url: "https://example.com/article",
    description: "Release notes",
    public_stats: true,
  });
});

test("surfaces API errors", async () => {
  const fetchImpl = async () =>
    new Response(JSON.stringify({ message: "API key is not valid." }), { status: 422 });

  await assert.rejects(
    createShortLink(
      { apiToken: "bad-token", longUrl: "https://example.com" },
      fetchImpl,
    ),
    /API key is not valid/,
  );
});

test("rejects non-absolute URLs before making a request", async () => {
  await assert.rejects(
    createShortLink({ apiToken: "token", longUrl: "example.com" }, async () => {}),
    /valid absolute URL/,
  );
});

test("extracts Laravel validation errors", () => {
  assert.equal(
    errorMessage({ errors: { long_url: ["The long url field is required."] } }, 422),
    "The long url field is required.",
  );
});
