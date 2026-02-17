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

const DESCRIPTION = "Install development tools (Rust, Deno, etc.).";

if (import.meta.main) {
  const opts = parseCommonArgs();
  if (opts.help) printUsageAndExit("install-dev-tools", DESCRIPTION);

  const platform = await assertSupportedPlatform();
  info(`Installing dev tools on ${platform.distro}${opts.dryRun ? " (dry-run)" : ""}...`);

  const results: ScriptResult[] = [];

  // TODO: Phase 4 — install development tools
  results.push(okResult("install-dev-tools stub"));

  printSummary(results);
  Deno.exit(exitCode(results));
}
