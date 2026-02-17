import $ from "@david/dax";
import type { DryRunnable } from "./types.ts";
import { info, warn } from "./output.ts";

/**
 * Execute a shell command, or log it in dry-run mode.
 *
 * Returns the CommandResult in normal mode, or undefined in dry-run mode.
 */
export async function exec(
  command: string,
  opts: DryRunnable,
): Promise<void> {
  if (opts.dryRun) {
    info(`[dry-run] ${command}`);
    return;
  }
  await $`${command}`.printCommand();
}

/**
 * Execute a shell command via dax template literal.
 * For commands that need proper argument splitting, use this over `exec`.
 */
export async function run(
  args: string[],
  opts: DryRunnable,
): Promise<void> {
  const display = args.join(" ");
  if (opts.dryRun) {
    info(`[dry-run] ${display}`);
    return;
  }
  const cmd = new Deno.Command(args[0], {
    args: args.slice(1),
    stdout: "inherit",
    stderr: "inherit",
  });
  const status = await cmd.output();
  if (!status.success) {
    warn(`Command failed: ${display}`);
  }
}

/**
 * Write a file, or log the action in dry-run mode.
 */
export async function writeFile(
  path: string,
  content: string,
  opts: DryRunnable,
): Promise<void> {
  if (opts.dryRun) {
    info(`[dry-run] write ${path} (${content.length} bytes)`);
    return;
  }
  await Deno.writeTextFile(path, content);
}

/**
 * Create a symlink, or log the action in dry-run mode.
 */
export async function symlink(
  source: string,
  target: string,
  opts: DryRunnable,
): Promise<void> {
  if (opts.dryRun) {
    info(`[dry-run] symlink ${source} -> ${target}`);
    return;
  }
  try {
    await Deno.symlink(source, target);
  } catch (e) {
    if (e instanceof Deno.errors.AlreadyExists) {
      warn(`Symlink already exists: ${target}`);
    } else {
      throw e;
    }
  }
}
