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

const DESCRIPTION = "Create symlinks for configuration files.";

if (import.meta.main) {
  const opts = parseCommonArgs();
  if (opts.help) printUsageAndExit("create-symlinks", DESCRIPTION);

  const platform = await assertSupportedPlatform();
  info(`Creating symlinks on ${platform.distro}${opts.dryRun ? " (dry-run)" : ""}...`);

  const results: ScriptResult[] = [];

  // TODO: Phase 2 — define symlink mappings and create them
  results.push(okResult("create-symlinks stub"));

  printSummary(results);
  Deno.exit(exitCode(results));
}
