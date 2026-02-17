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

const DESCRIPTION = "Install the FiraCode Nerd Font.";

if (import.meta.main) {
  const opts = parseCommonArgs();
  if (opts.help) printUsageAndExit("install-font", DESCRIPTION);

  const platform = await assertSupportedPlatform();
  info(`Installing FiraCode font on ${platform.distro}${opts.dryRun ? " (dry-run)" : ""}...`);

  const results: ScriptResult[] = [];

  // TODO: Phase 1 — download and install FiraCode Nerd Font
  results.push(okResult("install-firacode-font stub"));

  printSummary(results);
  Deno.exit(exitCode(results));
}
