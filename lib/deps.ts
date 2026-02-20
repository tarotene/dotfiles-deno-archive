/**
 * Utilities for parsing declarative config files and checking system dependencies.
 */

import type { SymlinkSpec } from "./types.ts";

/** Parse a declarative text file: one item per line, # comments, blank lines skipped. */
export function parseTextList(content: string): string[] {
  return content
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "" && !line.startsWith("#"));
}

/**
 * Parse a symlink manifest file in "source <- link" format.
 * Comments (#) and blank lines are skipped. $HOME is NOT expanded (kept pure for testability).
 * Throws on malformed lines.
 */
export function parseLinksConf(content: string): SymlinkSpec[] {
  const results: SymlinkSpec[] = [];
  for (const rawLine of content.split("\n")) {
    const line = rawLine.trim();
    if (line === "" || line.startsWith("#")) continue;
    const idx = line.indexOf("<-");
    if (idx === -1) {
      throw new Error(`Malformed line in links.conf (missing "<-"): "${line}"`);
    }
    if (line.lastIndexOf("<-") !== idx) {
      throw new Error(`Malformed line in links.conf (multiple "<-" separators): "${line}"`);
    }
    const source = line.slice(0, idx).trim();
    const target = line.slice(idx + 2).trim();
    if (source === "" || target === "") {
      throw new Error(`Empty source or target in links.conf: "${line}"`);
    }
    results.push({ source, target });
  }
  return results;
}

/** Check which of the given command names are missing from the system PATH. */
export async function findMissingDeps(commands: string[]): Promise<string[]> {
  const missing: string[] = [];
  for (const cmd of commands) {
    const proc = new Deno.Command("which", {
      args: [cmd],
      stdout: "null",
      stderr: "null",
    });
    const { success } = await proc.output();
    if (!success) {
      missing.push(cmd);
    }
  }
  return missing;
}
