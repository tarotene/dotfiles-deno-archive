import { assertEquals } from "@std/assert";
import { errResult, exitCode, okResult, parseCommonArgs } from "../lib/mod.ts";

Deno.test("okResult creates a successful result", () => {
  const result = okResult("done");
  assertEquals(result.ok, true);
  assertEquals(result.message, "done");
});

Deno.test("errResult creates a failure result", () => {
  const result = errResult("failed", new Error("boom"));
  assertEquals(result.ok, false);
  assertEquals(result.message, "failed");
  if (!result.ok) {
    assertEquals(result.error.message, "boom");
  }
});

Deno.test("exitCode returns 0 when all results are ok", () => {
  const results = [okResult("a"), okResult("b")];
  assertEquals(exitCode(results), 0);
});

Deno.test("exitCode returns 1 when any result is not ok", () => {
  const results = [okResult("a"), errResult("b", new Error("fail"))];
  assertEquals(exitCode(results), 1);
});

Deno.test("exitCode returns 0 for empty results", () => {
  assertEquals(exitCode([]), 0);
});

Deno.test("parseCommonArgs defaults to no flags", () => {
  const opts = parseCommonArgs([]);
  assertEquals(opts.dryRun, false);
  assertEquals(opts.help, false);
});

Deno.test("parseCommonArgs parses --dry-run", () => {
  const opts = parseCommonArgs(["--dry-run"]);
  assertEquals(opts.dryRun, true);
  assertEquals(opts.help, false);
});

Deno.test("parseCommonArgs parses -n shorthand", () => {
  const opts = parseCommonArgs(["-n"]);
  assertEquals(opts.dryRun, true);
});

Deno.test("parseCommonArgs parses --help", () => {
  const opts = parseCommonArgs(["--help"]);
  assertEquals(opts.help, true);
});

Deno.test("parseCommonArgs parses -h shorthand", () => {
  const opts = parseCommonArgs(["-h"]);
  assertEquals(opts.help, true);
});

Deno.test("parseCommonArgs parses combined flags", () => {
  const opts = parseCommonArgs(["-n", "-h"]);
  assertEquals(opts.dryRun, true);
  assertEquals(opts.help, true);
});
