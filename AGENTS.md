# AGENTS.md — Development Workflow Rules

The key words "MUST", "MUST NOT", "REQUIRED", "SHALL", "SHALL NOT", "SHOULD", "SHOULD NOT",
"RECOMMENDED", "MAY", and "OPTIONAL" in this document are to be interpreted as described in
RFC 2119.

## Script Structure Pattern

All scripts MUST follow this structure:

```typescript
#!/usr/bin/env -S deno run --allow-all
import { parseCommonArgs, printUsageAndExit, assertSupportedPlatform, ... } from "../lib/mod.ts";

const DESCRIPTION = "Short description of what this script does.";

if (import.meta.main) {
  const opts = parseCommonArgs();
  if (opts.help) printUsageAndExit("task-name", DESCRIPTION);

  const platform = await assertSupportedPlatform();
  // ... script logic collecting ScriptResult[] ...
  printSummary(results);
  Deno.exit(exitCode(results));
}
```

## Import Rules

- External dependencies MUST use bare specifiers from `deno.json` imports (e.g., `@david/dax`)
- Internal imports MUST use relative paths with `.ts` extension
- Shared utilities MUST be imported from `../lib/mod.ts`, not individual files
- `@std/` imports MUST use subpath exports (e.g., `@std/fmt/colors`, not `@std/fmt`)

## Type Safety

- `compilerOptions.strict` is enabled; MUST NOT be disabled
- `any` type MUST NOT be used; prefer `unknown` with type narrowing
- All functions MUST have explicit return types
- `ScriptResult` MUST be used for operation outcomes

## Dry-Run Requirements

- All file system mutations MUST use helpers from `lib/dry-run.ts`
- `--dry-run` (`-n`) MUST be supported by every script
- Dry-run output MUST clearly indicate `[dry-run]` prefix

## Testing

- Tests MUST be placed in `tests/` directory
- Test files MUST be named `*_test.ts`
- Tests MUST use `@std/assert` (not custom assertions)
- `deno task test` MUST pass before committing

## Git Workflow

- `git rebase` MUST be used instead of `git pull`
- Commit messages MUST follow Conventional Commits format
- Feature branches MUST be rebased against main before push
- 1 PR per 1 Issue

## CI Requirements

- All of the following MUST pass:
  - `deno task check` (type checking)
  - `deno task test` (tests)
  - `deno fmt --check` (formatting)
  - `deno lint` (linting)
