import * as core from "@actions/core";
import { createShortLink } from "./tly.js";

async function run() {
  try {
    const apiToken = core.getInput("api-token", { required: true });
    core.setSecret(apiToken);

    const publicStatsInput = core.getInput("public-stats");
    const result = await createShortLink({
      apiToken,
      longUrl: core.getInput("long-url", { required: true }),
      domain: core.getInput("domain"),
      shortId: core.getInput("short-id"),
      description: core.getInput("description"),
      expireAtDatetime: core.getInput("expire-at-datetime"),
      publicStats: publicStatsInput === "" ? undefined : core.getBooleanInput("public-stats"),
    });

    core.setOutput("short-url", result.short_url);
    core.setOutput("short-id", result.short_id ?? "");
    core.setOutput("response", JSON.stringify(result));
    core.info(`Created short link: ${result.short_url}`);
  } catch (error) {
    core.setFailed(error instanceof Error ? error.message : String(error));
  }
}

run();
