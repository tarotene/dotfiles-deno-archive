#!/usr/bin/env -S deno run --allow-all
import { parseArgs } from "@std/cli/parse-args";
import { dirname, fromFileUrl, join } from "@std/path";
import {
  assertSupportedPlatform,
  type CommonOptions,
  errResult,
  exitCode,
  info,
  okResult,
  parseLinksConf,
  printSummary,
  type ScriptResult,
  symlink,
  warn,
} from "../lib/mod.ts";

const DESCRIPTION = "Create symlinks for dotfiles configuration files.";
const REPO_ROOT = fromFileUrl(new URL("../", import.meta.url));
const LINKS_CONF = join(REPO_ROOT, "config", "links.conf");

interface Options extends CommonOptions {
  force: boolean;
}

function parseOpts(args: string[] = Deno.args): Options {
  const parsed = parseArgs(args, {
    boolean: ["dry-run", "help", "force"],
    alias: { h: "help", n: "dry-run", f: "force" },
    default: { "dry-run": false, help: false, force: false },
  });
  return { dryRun: parsed["dry-run"], help: parsed.help, force: parsed.force };
}

function printHelp(): never {
  console.log(`Usage: deno task create-symlinks [OPTIONS]`);
  console.log();
  console.log(DESCRIPTION);
  console.log();
  console.log("Options:");
  console.log("  -n, --dry-run  Show what would be done without making changes");
  console.log("  -f, --force    Overwrite existing files or wrong symlinks");
  console.log("  -h, --help     Show this help message");
  Deno.exit(0);
}

if (import.meta.main) {
  const opts = parseOpts();
  if (opts.help) printHelp();

  const platform = await assertSupportedPlatform();
  info(
    `Creating symlinks on ${platform.distro}${opts.dryRun ? " (dry-run)" : ""}${
      opts.force ? " (force)" : ""
    }...`,
  );

  const home = Deno.env.get("HOME");
  if (!home) {
    console.error("ERROR: $HOME is not set");
    Deno.exit(1);
  }

  const content = await Deno.readTextFile(LINKS_CONF);
  const specs = parseLinksConf(content);
  const results: ScriptResult[] = [];

  for (const spec of specs) {
    const sourcePath = join(REPO_ROOT, spec.source);
    // NOTE: only literal "$HOME" is expanded here; "${HOME}" or other shell forms are not handled.
    const targetPath = spec.target.replace("$HOME", home);
    const label = `${spec.source} -> ${targetPath}`;

    // Verify source exists in repo
    try {
      await Deno.stat(sourcePath);
    } catch {
      results.push(
        errResult(`source missing: ${spec.source}`, new Error(`Not found: ${sourcePath}`)),
      );
      continue;
    }

    // Inspect target state (lstat does not follow symlinks)
    let targetStat: Deno.FileInfo | null = null;
    try {
      targetStat = await Deno.lstat(targetPath);
    } catch {
      // target does not exist — will be created below
    }

    if (targetStat === null) {
      // Nothing exists: create parent dir and symlink
      const parentDir = dirname(targetPath);
      if (opts.dryRun) {
        info(`[dry-run] mkdir -p ${parentDir}`);
      } else {
        await Deno.mkdir(parentDir, { recursive: true });
      }
      await symlink(sourcePath, targetPath, opts);
      results.push(okResult(`linked: ${label}`));
    } else if (targetStat.isSymlink) {
      const existing = await Deno.readLink(targetPath);
      if (existing === sourcePath) {
        // Correct symlink: skip
        info(`already linked: ${label}`);
      } else if (opts.force) {
        // Wrong symlink + --force: remove and relink
        if (opts.dryRun) {
          info(`[dry-run] remove wrong symlink ${targetPath}`);
        } else {
          await Deno.remove(targetPath);
        }
        await symlink(sourcePath, targetPath, opts);
        results.push(okResult(`relinked: ${label}`));
      } else {
        warn(`Wrong symlink at ${targetPath} -> ${existing} (use --force to override)`);
        results.push(
          errResult(
            `wrong symlink: ${targetPath}`,
            new Error(`Points to ${existing}, expected ${sourcePath}`),
          ),
        );
      }
    } else {
      // Regular file or directory
      if (opts.force) {
        if (opts.dryRun) {
          info(`[dry-run] remove existing file/dir ${targetPath}`);
        } else {
          await Deno.remove(targetPath, { recursive: true });
        }
        await symlink(sourcePath, targetPath, opts);
        results.push(okResult(`replaced and linked: ${label}`));
      } else {
        warn(`File or directory already exists at ${targetPath} (use --force to override)`);
        results.push(
          errResult(
            `file exists: ${targetPath}`,
            new Error("File or directory already exists"),
          ),
        );
      }
    }
  }

  printSummary(results);
  Deno.exit(exitCode(results));
}
