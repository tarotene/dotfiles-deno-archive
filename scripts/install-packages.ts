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

const DESCRIPTION = "Install APT and Cargo packages from declarative lists.";

if (import.meta.main) {
  const opts = parseCommonArgs();
  if (opts.help) printUsageAndExit("install-packages", DESCRIPTION);

  const platform = await assertSupportedPlatform();
  info(`Installing packages on ${platform.distro}${opts.dryRun ? " (dry-run)" : ""}...`);

  const results: ScriptResult[] = [];

  // TODO: Phase 3 — read package lists and install
  results.push(okResult("install-packages stub"));

  printSummary(results);
  Deno.exit(exitCode(results));
}
