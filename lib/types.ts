/** Result of a script or sub-task execution. */
export type ScriptResult =
  | { ok: true; message: string }
  | { ok: false; message: string; error: Error };

/** Create a successful result. */
export function okResult(message: string): ScriptResult {
  return { ok: true, message };
}

/** Create a failure result. */
export function errResult(message: string, error: Error): ScriptResult {
  return { ok: false, message, error };
}

/** Derive a process exit code from a list of results. */
export function exitCode(results: ScriptResult[]): number {
  return results.every((r) => r.ok) ? 0 : 1;
}

/** APT or Cargo package specification. */
export interface PackageSpec {
  name: string;
  manager: "apt" | "cargo";
  description?: string;
}

/** Symlink mapping from source (repo-relative) to target (absolute). */
export interface SymlinkSpec {
  source: string;
  target: string;
}

/** Detected platform information. */
export interface PlatformInfo {
  os: "linux" | "unknown";
  distro: string;
  distroVersion: string;
  isWSL: boolean;
}

/** Common options shared by all scripts. */
export interface CommonOptions {
  dryRun: boolean;
  help: boolean;
}

/** Options for operations that support dry-run mode. */
export interface DryRunnable {
  dryRun: boolean;
}
