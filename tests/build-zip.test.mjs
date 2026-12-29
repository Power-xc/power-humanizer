// 설명이 바뀌고, 폴더 밖이나 없는 파일로 가는 링크가 남으면 실패하는지 본다
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { inflateRawSync } from 'node:zlib'
import { buildSkillZip } from '../scripts/build-zip.mjs'

const check = (cond, label) => assert.ok(cond, label)

function unzip(bytes) {
  const files = new Map()
  for (let at = 0; bytes.readUInt32LE(at) === 0x04034b50;) {
    const packed = bytes.readUInt32LE(at + 18)
    const nameLength = bytes.readUInt16LE(at + 26)
    const start = at + 30 + nameLength + bytes.readUInt16LE(at + 28)
    files.set(bytes.toString('utf8', at + 30, at + 30 + nameLength), inflateRawSync(bytes.subarray(start, start + packed)).toString('utf8'))
    at = start + packed
  }
  return files
}

const dir = mkdtempSync(join(tmpdir(), 'humanizer-zip-'))
const put = (path, text) => {
  mkdirSync(join(dir, path, '..'), { recursive: true })
  writeFileSync(join(dir, path), text)
}
try {
  put('SKILL.md', `---
name: sample
description: "짧은 설명"
license: MIT
---

<!-- zip-description: 압축 파일용 긴 설명 -->

# Sample

[참고](references/a.md)

## Constraints

- 남는 절
`)
  put('references/a.md', '# A\n본문\n')
  put('.DS_Store', 'x')

  const bytes = buildSkillZip(dir, 'sample')
  const files = unzip(bytes)
  check([...files.keys()].join() === 'sample/SKILL.md,sample/references/a.md', `담는 파일: ${[...files.keys()]}`)
  const skill = files.get('sample/SKILL.md') ?? ''
  check(skill.includes('description: "압축 파일용 긴 설명"') && !skill.includes('zip-description'), '설명을 압축 파일용 글로 바꾸고 주석을 지운다')
  check(skill.includes('## Constraints'), '본문은 그대로 둔다')
  check(bytes.equals(buildSkillZip(dir, 'sample')), '같은 입력은 같은 바이트다')

  const fails = (text) => {
    put('references/a.md', text)
    try { buildSkillZip(dir, 'sample'); return '' } catch (error) { return error.message }
  }
  check(fails('[밖](../../other.md)\n').includes('폴더 밖'), '폴더 밖 링크가 남으면 실패한다')
  check(fails('[없음](missing.md)\n').includes('없는 파일'), '없는 파일 링크가 남으면 실패한다')
} finally {
  rmSync(dir, { recursive: true, force: true })
}
