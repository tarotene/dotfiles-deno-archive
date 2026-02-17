#!/usr/bin/env -S deno run --allow-all
import {
  exitCode,
  info,
  okResult,
  parseCommonArgs,
  printSummary,
  printUsageAndExit,
  type ScriptResult,
} from "../lib/mod.ts";

const DESCRIPTION = "Run all dotfiles setup tasks in sequence.";

if (import.meta.main) {
  const opts = parseCommonArgs();
  if (opts.help) printUsageAndExit("setup", DESCRIPTION);

  info(`Starting dotfiles setup${opts.dryRun ? " (dry-run)" : ""}...`);

  const results: ScriptResult[] = [];

  // TODO: Phase 1+ — invoke sub-scripts in order:
  //   fix-ssh-permissions, install-firacode-font,
  //   create-symlinks, install-packages, install-dev-tools
  results.push(okResult("setup orchestrator initialized"));

  printSummary(results);
  Deno.exit(exitCode(results));
}
