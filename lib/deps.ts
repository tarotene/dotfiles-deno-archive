/**
 * Utilities for parsing declarative config files and checking system dependencies.
 */

/** Parse a declarative text file: one item per line, # comments, blank lines skipped. */
export function parseTextList(content: string): string[] {
  return content
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "" && !line.startsWith("#"));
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
