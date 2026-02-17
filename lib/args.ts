import { parseArgs } from "@std/cli/parse-args";
import type { CommonOptions } from "./types.ts";

/** Parse the common CLI flags shared by all scripts. */
export function parseCommonArgs(args: string[] = Deno.args): CommonOptions {
  const parsed = parseArgs(args, {
    boolean: ["dry-run", "help"],
    alias: { h: "help", n: "dry-run" },
    default: { "dry-run": false, help: false },
  });
  return {
    dryRun: parsed["dry-run"],
    help: parsed.help,
  };
}

/** Print usage and exit. */
export function printUsageAndExit(scriptName: string, description: string): never {
  console.log(`Usage: deno task ${scriptName} [OPTIONS]`);
  console.log();
  console.log(description);
  console.log();
  console.log("Options:");
  console.log("  -n, --dry-run  Show what would be done without making changes");
  console.log("  -h, --help     Show this help message");
  Deno.exit(0);
}
