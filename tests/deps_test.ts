import { assertEquals } from "@std/assert";
import { findMissingDeps, parseTextList } from "../lib/mod.ts";

// --- parseTextList ---

Deno.test("parseTextList parses simple lines", () => {
  const result = parseTextList("FiraCode\nJetBrainsMono\n");
  assertEquals(result, ["FiraCode", "JetBrainsMono"]);
});

Deno.test("parseTextList skips comments and blank lines", () => {
  const input = `# This is a comment
FiraCode

# Another comment
JetBrainsMono
`;
  assertEquals(parseTextList(input), ["FiraCode", "JetBrainsMono"]);
});

Deno.test("parseTextList trims whitespace", () => {
  const input = "  FiraCode  \n\tJetBrainsMono\t\n";
  assertEquals(parseTextList(input), ["FiraCode", "JetBrainsMono"]);
});

Deno.test("parseTextList returns empty array for empty input", () => {
  assertEquals(parseTextList(""), []);
});

Deno.test("parseTextList returns empty array for comments-only input", () => {
  assertEquals(parseTextList("# just a comment\n# another\n"), []);
});

// --- findMissingDeps ---

Deno.test("findMissingDeps returns empty for existing commands", async () => {
  const missing = await findMissingDeps(["ls", "cat"]);
  assertEquals(missing, []);
});

Deno.test("findMissingDeps detects missing commands", async () => {
  const missing = await findMissingDeps(["__nonexistent_command_xyz__"]);
  assertEquals(missing, ["__nonexistent_command_xyz__"]);
});

Deno.test("findMissingDeps handles mixed present and missing", async () => {
  const missing = await findMissingDeps(["ls", "__nonexistent_command_xyz__", "cat"]);
  assertEquals(missing, ["__nonexistent_command_xyz__"]);
});
