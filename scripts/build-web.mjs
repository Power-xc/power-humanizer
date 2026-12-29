// 체험 페이지를 _site 에 모은다. 규칙과 검사 코드는 lib 의 것을 그대로 쓴다.
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(import.meta.url), "../..");
const OUT = join(ROOT, "_site");
const LIB = ["scan.mjs", "markdown.mjs", "signature.mjs", "request.mjs", "tells.json"];

rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, "lib"), { recursive: true });
cpSync(join(ROOT, "web"), OUT, { recursive: true });
for (const file of LIB) cpSync(join(ROOT, "lib", file), join(OUT, "lib", file));
console.log(OUT);
