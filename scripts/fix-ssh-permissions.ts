#!/usr/bin/env -S deno run --allow-all
import {
  assertSupportedPlatform,
  exitCode,
  info,
  okResult,
  parseCommonArgs,
  printSummary,
  printUsageAndExit,
  type ScriptResult,
} from "../lib/mod.ts";

const DESCRIPTION = "Fix SSH directory and file permissions.";

if (import.meta.main) {
  const opts = parseCommonArgs();
  if (opts.help) printUsageAndExit("fix-ssh", DESCRIPTION);

  const platform = await assertSupportedPlatform();
  info(`Fixing SSH permissions on ${platform.distro}${opts.dryRun ? " (dry-run)" : ""}...`);

  const results: ScriptResult[] = [];

  // TODO: Phase 1 — set correct permissions on ~/.ssh
  results.push(okResult("fix-ssh-permissions stub"));

  printSummary(results);
  Deno.exit(exitCode(results));
}
