#!/usr/bin/env node
// 스킬 폴더를 claude.ai 에 올릴 수 있는 ZIP 으로 만든다. 같은 입력이면 같은 바이트가 나온다.

import { readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs'
import { dirname, join, posix, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { deflateRawSync } from 'node:zlib'
import { fencedLines } from '../lib/markdown.mjs'

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))
const SKILL = 'natural-voice'
const USAGE = '사용: node scripts/build-zip.mjs [--out <파일>]'
const MAX_DESCRIPTION = 1024
const NAME_SHAPE = /^[a-z0-9-]+$/
const DOS_DATE_1980_01_01 = 0x21
const UTF8_FLAG = 0x0800
const DEFLATE = 8
const UNIX_FILE_MODE = 0o100644
const ZIP_DESCRIPTION = /^<!--\s*zip-description:\s*(.*?)\s*-->[ \t]*\n?/m

function listFiles(dir, prefix = '') {
  return readdirSync(join(dir, prefix), { withFileTypes: true }).flatMap((e) => {
    const path = prefix ? `${prefix}/${e.name}` : e.name
    if (e.isDirectory()) return listFiles(dir, path)
    return e.isFile() ? [path] : []
  })
}

const isShipped = (path) => !path.split('/').at(-1).startsWith('.')

const readText = (path) => readFileSync(path, 'utf8').replace(/\r\n?/g, '\n')

function frontmatterOf(text) {
  const block = text.match(/^---\n([\s\S]*?)\n---\n/)?.[1]
  if (block === undefined) throw new Error('SKILL.md: frontmatter 가 없음')
  const field = (key) => block.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'))?.[1].trim().replace(/^["']|["']$/g, '') ?? ''
  return { name: field('name'), description: field('description') }
}

// claude.ai 에는 훅이 없어서, 평소 대화에서도 스킬이 켜지도록 더 긴 설명을 쓴다
function useZipDescription(text) {
  const match = text.match(ZIP_DESCRIPTION)
  if (!match) return text
  const line = `description: ${JSON.stringify(match[1])}`
  return text.replace(ZIP_DESCRIPTION, '').replace(/^description:.*$/m, () => line)
}

function checkFrontmatter(skillMd) {
  const { name, description } = frontmatterOf(skillMd)
  if (!NAME_SHAPE.test(name)) throw new Error(`SKILL.md: name "${name}" 은 소문자·숫자·하이픈만 쓴다`)
  if (!description) throw new Error('SKILL.md: description 이 없음')
  if (description.length > MAX_DESCRIPTION) throw new Error(`SKILL.md: description ${description.length}자 > ${MAX_DESCRIPTION}자`)
}

function brokenLinks(files) {
  return [...files].filter(([path]) => path.endsWith('.md')).flatMap(([path, data]) => {
    const lines = data.toString('utf8').split('\n')
    const fenced = fencedLines(lines)
    return lines.flatMap((line, i) => {
      if (fenced[i]) return []
      return [...line.replace(/`[^`]*`/g, '').matchAll(/\]\(\s*<?([^)\s>]+)/g)].flatMap(([, link]) => {
        const target = link.split('#')[0]
        if (!target || /^[a-z][a-z0-9+.-]*:/i.test(target)) return []
        const to = posix.normalize(posix.join(posix.dirname(path), target))
        if (to === '..' || to.startsWith('../') || posix.isAbsolute(target)) return [`${path}:${i + 1} 폴더 밖으로 가는 링크 ${link}`]
        const folder = to.replace(/\/$/, '')
        const isThere = files.has(folder) || [...files.keys()].some((f) => f.startsWith(`${folder}/`))
        return isThere ? [] : [`${path}:${i + 1} 없는 파일로 가는 링크 ${link}`]
      })
    })
  })
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc32 = (buf) => (buf.reduce((c, b) => CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8), 0xffffffff) ^ 0xffffffff) >>> 0

function record(fields) {
  const out = Buffer.alloc(fields.reduce((sum, [, size]) => sum + size, 0))
  fields.reduce((at, [value, size]) => out.writeUIntLE(value, at, size), 0)
  return out
}

function zip(entries) {
  const locals = []
  const centrals = []
  let offset = 0
  for (const [path, data] of entries) {
    const name = Buffer.from(path, 'utf8')
    const packed = deflateRawSync(data, { level: 9 })
    const shared = [[20, 2], [UTF8_FLAG, 2], [DEFLATE, 2], [0, 2], [DOS_DATE_1980_01_01, 2], [crc32(data), 4], [packed.length, 4], [data.length, 4], [name.length, 2], [0, 2]]
    const local = Buffer.concat([record([[0x04034b50, 4], ...shared]), name, packed])
    centrals.push(Buffer.concat([record([[0x02014b50, 4], [0x0314, 2], ...shared, [0, 2], [0, 2], [0, 2], [(UNIX_FILE_MODE << 16) >>> 0, 4], [offset, 4]]), name]))
    locals.push(local)
    offset += local.length
  }
  const directory = Buffer.concat(centrals)
  const end = record([[0x06054b50, 4], [0, 2], [0, 2], [entries.length, 2], [entries.length, 2], [directory.length, 4], [offset, 4], [0, 2]])
  return Buffer.concat([...locals, directory, end])
}

export function buildSkillZip(dir, id) {
  const files = new Map(listFiles(dir).filter(isShipped).sort().map((path) => {
    if (!path.endsWith('.md')) return [path, readFileSync(join(dir, path))]
    const source = readText(join(dir, path))
    const text = path === 'SKILL.md' ? useZipDescription(source) : source
    return [path, Buffer.from(text, 'utf8')]
  }))
  if (!files.has('SKILL.md')) throw new Error(`SKILL.md 가 없음: ${dir}`)
  checkFrontmatter(files.get('SKILL.md').toString('utf8'))
  const broken = brokenLinks(files)
  if (broken.length) throw new Error(`링크 ${broken.length}건\n  ${broken.join('\n  ')}`)
  return zip([...files].map(([path, data]) => [`${id}/${path}`, data]))
}

function main(args) {
  const [flag, out, ...rest] = args
  if (rest.length || (flag !== undefined && (flag !== '--out' || !out))) {
    console.error(USAGE)
    return 2
  }
  const target = resolve(out ?? `${SKILL}.zip`)
  try {
    const bytes = buildSkillZip(join(ROOT, 'skills', SKILL), SKILL)
    writeFileSync(target, bytes)
    console.log(`${target} (${bytes.length.toLocaleString('en-US')}바이트)`)
    return 0
  } catch (error) {
    console.error(`오류: ${error.message}`)
    return 1
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) process.exitCode = main(process.argv.slice(2))
