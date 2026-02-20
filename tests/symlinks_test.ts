import { assertEquals, assertThrows } from "@std/assert";
import { parseLinksConf } from "../lib/mod.ts";

Deno.test("parseLinksConf parses a single entry", () => {
  const input = "config/foo.conf <- $HOME/.config/foo.conf\n";
  assertEquals(parseLinksConf(input), [
    { source: "config/foo.conf", target: "$HOME/.config/foo.conf" },
  ]);
});

Deno.test("parseLinksConf parses multiple entries", () => {
  const input = [
    "config/a.conf <- $HOME/.config/a.conf",
    "config/b.conf <- $HOME/.config/b.conf",
  ].join("\n");
  assertEquals(parseLinksConf(input), [
    { source: "config/a.conf", target: "$HOME/.config/a.conf" },
    { source: "config/b.conf", target: "$HOME/.config/b.conf" },
  ]);
});

Deno.test("parseLinksConf skips comment lines", () => {
  const input = `# This is a comment
config/foo.conf <- $HOME/.config/foo.conf
# Another comment
`;
  assertEquals(parseLinksConf(input), [
    { source: "config/foo.conf", target: "$HOME/.config/foo.conf" },
  ]);
});

Deno.test("parseLinksConf skips blank lines", () => {
  const input = `
config/foo.conf <- $HOME/.config/foo.conf

config/bar.conf <- $HOME/.config/bar.conf
`;
  assertEquals(parseLinksConf(input), [
    { source: "config/foo.conf", target: "$HOME/.config/foo.conf" },
    { source: "config/bar.conf", target: "$HOME/.config/bar.conf" },
  ]);
});

Deno.test("parseLinksConf trims surrounding whitespace", () => {
  const input = "  config/foo.conf  <-  $HOME/.config/foo.conf  \n";
  assertEquals(parseLinksConf(input), [
    { source: "config/foo.conf", target: "$HOME/.config/foo.conf" },
  ]);
});

Deno.test("parseLinksConf returns empty array for empty input", () => {
  assertEquals(parseLinksConf(""), []);
});

Deno.test("parseLinksConf preserves $HOME as literal (no expansion)", () => {
  const input = "config/foo.conf <- $HOME/.config/foo.conf\n";
  const [spec] = parseLinksConf(input);
  assertEquals(spec.target, "$HOME/.config/foo.conf");
});

Deno.test("parseLinksConf throws on line missing '<-'", () => {
  assertThrows(
    () => parseLinksConf("config/foo.conf -> $HOME/.config/foo.conf\n"),
    Error,
    "<-",
  );
});

Deno.test("parseLinksConf throws on empty source", () => {
  assertThrows(
    () => parseLinksConf("<- $HOME/.config/foo.conf\n"),
    Error,
    "Empty source or target",
  );
});

Deno.test("parseLinksConf throws on empty target", () => {
  assertThrows(
    () => parseLinksConf("config/foo.conf <-\n"),
    Error,
    "Empty source or target",
  );
});

Deno.test("parseLinksConf throws on multiple '<-' separators", () => {
  assertThrows(
    () => parseLinksConf("foo <- bar <- baz\n"),
    Error,
    "multiple",
  );
});
