#!/usr/bin/env node
import { runCheck } from "./check.mjs";
import { USAGE, UsageError, install, parseArgs } from "./install.mjs";

const HELP = `${USAGE}

글에서 AI 티 찾기: npx github:Power-xc/power-humanizer check <파일 ...|-> [--json]`;

function main([command, ...rest]) {
  if (command === "check") return runCheck(rest);
  const argv = command === "install" ? rest : [command, ...rest].filter((a) => a !== undefined);
  if (argv.includes("-h") || argv.includes("--help")) {
    console.log(HELP);
    return 0;
  }
  const results = install(parseArgs(argv));
  console.log(results.map((r) => r.message).join("\n"));
  return results.some((r) => r.status === "skipped") ? 1 : 0;
}

try {
  process.exitCode = main(process.argv.slice(2));
} catch (error) {
  if (!(error instanceof UsageError) && !error.syscall) throw error;
  console.error(`오류: ${error.message}${error instanceof UsageError ? `\n\n${HELP}` : ""}`);
  process.exitCode = error instanceof UsageError ? 2 : 1;
}
