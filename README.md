<p align="center">
  <img src="docs/assets/readme-banner.svg" alt="Generated banner showing the repository name dotfiles-deno-archive" width="480">
</p>

# dotfiles-deno-archive

A Deno and dax based dotfiles manager that installs packages and creates symlinks on Pop!_OS and Ubuntu.

## Install

Install Deno and put its bin directory on the shell path. Then clone the repository.

## Usage

Preview with `deno task setup --dry-run`, then apply with `deno task setup`. Separate tasks exist for package installation, symlink creation, development tools and Nerd Fonts. All tasks accept a dry-run flag and a help flag.

## Scope

Included: shared TypeScript utilities (types, dry-run aware command execution, platform detection, colored output, argument parsing), executable task scripts, static configuration files used as symlink sources, declarative APT and Cargo package lists, tests, and agent rules.

Not included: Snap, Flatpak, or pip system packages, and any macOS support.

## Development

Strict TypeScript on Deno with dax, using `deno task check`, `deno task test`, `deno fmt` and `deno lint`. A compile task builds the setup into a single binary. Design rules are simplicity, no any type, dry-run first and declarative data. The tool replaced earlier Bash and Zsh scripts.

## License

All rights reserved.
