import type { PlatformInfo } from "./types.ts";

/** Read a file and return its content, or empty string on failure. */
async function readFileOrEmpty(path: string): Promise<string> {
  try {
    return await Deno.readTextFile(path);
  } catch {
    return "";
  }
}

/** Parse /etc/os-release into a key-value map. */
function parseOsRelease(content: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const line of content.split("\n")) {
    const match = line.match(/^(\w+)=(.*)$/);
    if (match) {
      map.set(match[1], match[2].replace(/^"|"$/g, ""));
    }
  }
  return map;
}

/** Detect the current platform. */
export async function detectPlatform(): Promise<PlatformInfo> {
  const os = Deno.build.os === "linux" ? "linux" as const : "unknown" as const;

  const osRelease = parseOsRelease(await readFileOrEmpty("/etc/os-release"));
  const distro = osRelease.get("ID") ?? "unknown";
  const distroVersion = osRelease.get("VERSION_ID") ?? "unknown";

  const procVersion = await readFileOrEmpty("/proc/version");
  const isWSL = procVersion.toLowerCase().includes("microsoft");

  return { os, distro, distroVersion, isWSL };
}

/** Supported distros for this dotfiles setup. */
const SUPPORTED_DISTROS = ["ubuntu", "pop"];

/** Assert that the current platform is supported. Exits if not. */
export async function assertSupportedPlatform(): Promise<PlatformInfo> {
  const platform = await detectPlatform();
  if (platform.os !== "linux" || !SUPPORTED_DISTROS.includes(platform.distro)) {
    console.error(
      `Unsupported platform: ${platform.os}/${platform.distro}. ` +
        `Supported: Linux (${SUPPORTED_DISTROS.join(", ")})`,
    );
    Deno.exit(1);
  }
  return platform;
}
