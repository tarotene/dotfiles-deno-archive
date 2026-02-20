#!/usr/bin/env -S deno run --allow-all
import { join } from "@std/path";
import {
  assertSupportedPlatform,
  error,
  errResult,
  exitCode,
  findMissingDeps,
  info,
  okResult,
  parseCommonArgs,
  parseTextList,
  printSummary,
  printUsageAndExit,
  type ScriptResult,
  warn,
} from "../lib/mod.ts";

const DESCRIPTION = "Install Nerd Fonts listed in packages/declarative/fonts.txt.";
const FONTS_CONFIG = "packages/declarative/fonts.txt";
const FONTS_EXAMPLE = "packages/declarative/fonts.txt.example";
const NERD_FONTS_BASE_URL = "https://github.com/ryanoasis/nerd-fonts/releases/latest/download";
const REQUIRED_DEPS = ["curl", "unzip", "fc-cache"];

if (import.meta.main) {
  const opts = parseCommonArgs();
  if (opts.help) printUsageAndExit("install-fonts", DESCRIPTION);

  const platform = await assertSupportedPlatform();
  info(`Installing fonts on ${platform.distro}${opts.dryRun ? " (dry-run)" : ""}...`);

  const results: ScriptResult[] = [];

  // 1. Read config file
  let content: string;
  try {
    content = await Deno.readTextFile(FONTS_CONFIG);
  } catch {
    error(`${FONTS_CONFIG} not found. Copy the example to get started:`);
    error(`  cp ${FONTS_EXAMPLE} ${FONTS_CONFIG}`);
    results.push(errResult(`missing ${FONTS_CONFIG}`, new Error("config file not found")));
    printSummary(results);
    Deno.exit(exitCode(results));
  }

  // 2. Parse font names
  const fonts = parseTextList(content);
  if (fonts.length === 0) {
    info("No fonts listed in config. Nothing to do.");
    results.push(okResult("no fonts to install"));
    printSummary(results);
    Deno.exit(exitCode(results));
  }

  // 3. Check system dependencies
  const missing = await findMissingDeps(REQUIRED_DEPS);
  if (missing.length > 0) {
    error(`Missing required commands: ${missing.join(", ")}`);
    error("Install them with: sudo apt install curl unzip fontconfig");
    results.push(errResult(`missing deps: ${missing.join(", ")}`, new Error("deps not found")));
    printSummary(results);
    Deno.exit(exitCode(results));
  }

  // 4. Ensure font directory exists
  const home = Deno.env.get("HOME");
  if (!home) {
    results.push(errResult("$HOME not set", new Error("no HOME")));
    printSummary(results);
    Deno.exit(exitCode(results));
  }
  const fontDir = join(home, ".local", "share", "fonts");

  if (opts.dryRun) {
    info(`[dry-run] mkdir -p ${fontDir}`);
  } else {
    await Deno.mkdir(fontDir, { recursive: true });
  }

  // 5. Download and install each font
  for (const font of fonts) {
    const zipUrl = `${NERD_FONTS_BASE_URL}/${font}.zip`;
    const zipPath = join(fontDir, `${font}.zip`);

    if (opts.dryRun) {
      info(`[dry-run] curl -fsSL -o ${zipPath} ${zipUrl}`);
      info(`[dry-run] unzip -o ${zipPath} -d ${fontDir}`);
      info(`[dry-run] rm ${zipPath}`);
      results.push(okResult(`${font} (dry-run)`));
      continue;
    }

    info(`Downloading ${font}...`);
    const curl = new Deno.Command("curl", {
      args: ["-fsSL", "-o", zipPath, zipUrl],
      stdout: "inherit",
      stderr: "inherit",
    });
    const curlResult = await curl.output();
    if (!curlResult.success) {
      results.push(errResult(`download ${font}`, new Error(`curl exited ${curlResult.code}`)));
      continue;
    }

    info(`Extracting ${font}...`);
    const unzip = new Deno.Command("unzip", {
      args: ["-o", zipPath, "-d", fontDir],
      stdout: "null",
      stderr: "inherit",
    });
    const unzipResult = await unzip.output();
    if (!unzipResult.success) {
      results.push(errResult(`extract ${font}`, new Error(`unzip exited ${unzipResult.code}`)));
      continue;
    }

    try {
      await Deno.remove(zipPath);
    } catch {
      warn(`failed to remove ${zipPath}`);
    }
    results.push(okResult(`installed ${font}`));
  }

  // 6. Rebuild font cache
  const hasInstalledFont = results.some((r) => r.ok && r.message.startsWith("installed "));

  if (opts.dryRun) {
    info("[dry-run] fc-cache -fv");
  } else if (hasInstalledFont) {
    info("Rebuilding font cache...");
    const fcCache = new Deno.Command("fc-cache", {
      args: ["-fv"],
      stdout: "null",
      stderr: "inherit",
    });
    const cacheResult = await fcCache.output();
    if (!cacheResult.success) {
      results.push(errResult("fc-cache", new Error(`fc-cache exited ${cacheResult.code}`)));
    } else {
      results.push(okResult("font cache rebuilt"));
    }
  } else {
    info("No fonts were installed. Skipping font cache rebuild.");
  }

  printSummary(results);
  Deno.exit(exitCode(results));
}
