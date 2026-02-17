import { bold, green, red, yellow } from "@std/fmt/colors";
import type { ScriptResult } from "./types.ts";

export function info(msg: string): void {
  console.log(`${bold(green("[INFO]"))} ${msg}`);
}

export function warn(msg: string): void {
  console.warn(`${bold(yellow("[WARN]"))} ${msg}`);
}

export function error(msg: string): void {
  console.error(`${bold(red("[ERROR]"))} ${msg}`);
}

/** Print a summary table of script results. */
export function printSummary(results: ScriptResult[]): void {
  console.log();
  console.log(bold("─── Summary ───"));
  for (const r of results) {
    const icon = r.ok ? green("OK") : red("FAIL");
    console.log(`  ${icon}  ${r.message}`);
  }
  const total = results.length;
  const passed = results.filter((r) => r.ok).length;
  console.log(bold(`\n  ${passed}/${total} succeeded`));
}
