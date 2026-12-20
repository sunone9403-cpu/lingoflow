import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { dictionary } from 'cmu-pronouncing-dictionary'

const outPath = path.resolve('public/cmu-dict.txt')
const lines = []

// Keep pure lowercase English words 1..22 chars (excluding variant suffixes like "(2)")
for (const [word, phones] of Object.entries(dictionary)) {
  if (/^[a-z]{1,22}$/.test(word) && typeof phones === 'string' && phones.length > 0) {
    lines.push(`${word}\t${phones}`)
  }
}

lines.sort()
const content = lines.join('\n')
fs.mkdirSync(path.dirname(outPath), { recursive: true })
fs.writeFileSync(outPath, content, 'utf8')

const gz = zlib.gzipSync(Buffer.from(content, 'utf8'))
console.log(
  `Built ${outPath}: ${lines.length.toLocaleString()} words, ${(content.length / 1024 / 1024).toFixed(2)} MB raw, ${(gz.length / 1024).toFixed(0)} KB gzipped`
)
