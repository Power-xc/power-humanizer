// lib/scan.mjs 를 고치지 않고 브라우저에서 돌리려고 import map 이 node:* 를 이 파일로 돌린다.
// 읽는 파일은 규칙 목록 하나뿐이라 미리 받아 둔다.
const tells = await (await fetch("./lib/tells.json")).text();
export const readFileSync = () => tells;
export const fileURLToPath = String;
export const dirname = String;
export const join = (...parts) => parts.at(-1);
