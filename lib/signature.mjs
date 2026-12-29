// 이름이 Claude, Devin 인 사람은 뒤에 성이 온다. 네 칸 넘게 들여 쓴 줄은 서명을 설명하는 글이다
export const TRAILER_RE = [
  /^[ \t]{0,3}Co-Authored-By:\s*.*(?:\b(?:Codex|Copilot|Gemini|ChatGPT|GPT|Cursor|Kiro|Windsurf|Cline)\b|@anthropic\.com)/i,
  /^[ \t]{0,3}Co-Authored-By:\s*[^<\n]*\b(?:Claude|Devin)\b(?!\s+(?!(?:AI|Code|Opus|Sonnet|Haiku|Fable|Mythos|Agent)\b)[A-Za-zÀ-ɏ])/i,
  /^[ \t]{0,3}Claude-Session:/i,
  /^[ \t]{0,3}(?:[-*]\s+)?(?:<sub>\s*)?(?:🤖\s*)?Generated (?:with|by) (?:\[|\*\*)?Claude Code(?:\]|\*\*|<|\s*[.(]|\s*$)/i,
  /^[ \t]{0,3}Session:\s*https:\/\/claude\.ai\/code\//i,
];
