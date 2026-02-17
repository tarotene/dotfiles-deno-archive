# CLAUDE.md

@./AGENTS.md

## Project Overview

Deno + dax based dotfiles manager for Pop!_OS 24.04 and Ubuntu 24.04. Migrated from Bash/Zsh scripts
to type-safe TypeScript.

## Project Structure

```
lib/           Shared TypeScript utilities (types, dry-run, platform, output, args)
scripts/       Executable task scripts (setup, install-packages, create-symlinks, etc.)
config/        Static configuration files (symlink sources)
packages/      Declarative package lists (APT, Cargo)
tests/         Test files
```

## Development Commands

```
deno task check          Type-check all TypeScript
deno task test           Run tests
deno task setup          Run full dotfiles setup
deno task setup --dry-run  Preview changes without executing
deno fmt                 Format code
deno lint                Lint code
```

## Core Principles

- **Simplicity**: No unnecessary abstractions. Scripts SHOULD be under 200 lines.
- **Clarity**: Every script follows the same pattern: parse args, assert platform, execute,
  summarize.
- **Dry-run first**: All destructive operations MUST support `--dry-run`.
- **Type safety**: Strict TypeScript. No `any`. Use the types in `lib/types.ts`.
- **APT + Cargo only**: No Snap, no Flatpak, no pip for system packages.
- **Target platforms**: Pop!_OS 24.04, Ubuntu 24.04 (with WSL detection).

## Script Conventions

Every script MUST:

1. Start with `#!/usr/bin/env -S deno run --allow-all`
2. Import from `../lib/mod.ts`
3. Call `parseCommonArgs()` and handle `--help`
4. Call `assertSupportedPlatform()` before any system operations
5. Collect `ScriptResult[]` and call `printSummary()` at the end
6. Exit with `exitCode(results)`

## Prohibitions

- MUST NOT use `npm`, `node`, or Node.js APIs
- MUST NOT use `eval()` or dynamic code execution
- MUST NOT hardcode user-specific paths (use `$HOME`, `Deno.env`)
- MUST NOT install packages without dry-run support
