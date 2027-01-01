/**
 * scripts/texts.ts — every English text the site can show: page files, entity words, and the words in the code.
 * `npx tsx scripts/texts.ts [out.json]` counts the texts that have no Hindi or Odia yet. tests/contract/languages uses it too.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { REGISTRY } from '@shared/store/registry'
import { wordOf } from '@shared/view/text'
import { S } from '@shared/strings/en'
import { hi } from '@shared/strings/hi'
import { or } from '@shared/strings/or'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
/** Parts of a page file or an entity that are names for the program, not words for people. */
const NOT_WORDS = new Set(['component', 'entity', 'field', 'op', 'value', 'do', 'to', 'of', 'key', 'key_', 'id', 'route', 'layout', 'access', 'param', 'input', 'tone', 'icon', 'draft', 'step', 'if', 'list', 'options', 'sort', 'when', 'logTo', 'editDo', 'action', 'prdRef', 'kind', 'table', 'foreignKey', 'localKey', 'ref', 'spec', 'from', 'actors', 'inputs', 'set', 'related', 'statusField', 'titleField', 'fields', 'where', 'show', 'columns', 'record', 'part', 'mode', 'guard', 'saveAs', 'match', 'through'])
const isText = (s: string) => /[A-Za-z]{2}/.test(s) && !/^[a-z]+([A-Z]\w*)+$/.test(s) && !/^[@/#.]|^https?:|^\{[\w.]+\}$|^[a-z][\w-]*$|^[A-Z0-9_]+$/.test(s)

export function texts(): Set<string> {
  const out = new Set<string>()
  const add = (s: string) => { const x = s.trim(); if (isText(x)) out.add(s) }
  const walk = (o: unknown, key = ''): void => {
    if (Array.isArray(o)) o.forEach((x) => walk(x, key))
    else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { if (!NOT_WORDS.has(k) || (v && typeof v === 'object')) walk(v, k) }
    else if (typeof o === 'string' && !NOT_WORDS.has(key)) add(o)
  }
  for (const f of fs.readdirSync(path.join(ROOT, 'src/pages')).filter((x) => x.endsWith('.json'))) {
    const p = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/pages', f), 'utf8')) as Record<string, unknown>
    add(String(p.title ?? ''))
    walk(p.slots)
  }
  const words = (o: unknown): void => { if (Array.isArray(o)) o.forEach(words); else if (o && typeof o === 'object') Object.values(o).forEach(words); else if (typeof o === 'string' && /^[A-Z][A-Z0-9_]+$/.test(o)) out.add(wordOf(o)) }
  // Of a record only the fields that some page shows or asks for have words for people.
  const named = new Set<string>()
  const pagesText = fs.readdirSync(path.join(ROOT, 'src/pages')).filter((x) => x.endsWith('.json')).map((f) => fs.readFileSync(path.join(ROOT, 'src/pages', f), 'utf8')).join('\n')
  for (const m of pagesText.matchAll(/"(\w+)"|\{(\w+)\}/g)) named.add(m[1] ?? m[2])
  for (const e of Object.values(REGISTRY)) {
    const { fields, spec, transitions, rules, label, labelPlural } = e.meta
    const asked = new Set((transitions ?? []).flatMap((x) => [...(x.inputs ?? [])]))
    const shown = (k: string) => named.has(k) || asked.has(k)
    const some = { fields: fields.filter((x) => shown(x.key)), spec: Object.fromEntries(Object.entries(spec).filter(([k]) => shown(k))) }
    walk({ label, labelPlural, ...some, transitions, rules })
    words([some, transitions])
  }
  const files = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((x) => (x.isDirectory() ? files(path.join(d, x.name)) : [path.join(d, x.name)]))
  const code = ['src/view', 'src/store', 'src/config', 'src/lib', 'src/strings', 'apps/web/src', 'apps/mobile/src'].flatMap((d) => files(path.join(ROOT, d))).filter((f) => /\.tsx?$/.test(f) && !/strings.(hi|or)\.ts$|imagery|access\.ts$|\.d\.ts$/.test(f))
  for (const f of code) {
    const visit = (n: ts.Node): void => {
      if (ts.isImportDeclaration(n) || ts.isTypeNode(n) || ts.isExportDeclaration(n)) return
      if (ts.isJsxAttribute(n) && /^(className|contentContainerClassName|d|viewBox|testID|id|role|type|name|href|src)$/.test(n.name.getText())) return
      if (ts.isNewExpression(n) && n.expression.getText() === 'Error') return
      let s = ''
      if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) s = n.text
      // A filled text is found again by its shape, so each place gets a letter for a name.
      else if (ts.isTemplateExpression(n)) s = n.head.text + n.templateSpans.map((x, i) => `{${'abcdefgh'[i]}}${x.literal.text}`).join('')
      const call = ts.isCallExpression(n.parent ?? n) ? (n.parent as ts.CallExpression).expression.getText() : ''
      // A word of its own counts when it is given to t(); a sentence counts everywhere.
      const inT = ((): boolean => { let p: ts.Node | undefined = n.parent; while (p && (ts.isConditionalExpression(p) || ts.isParenthesizedExpression(p) || ts.isBinaryExpression(p))) p = p.parent; return Boolean(p && ts.isCallExpression(p) && p.expression.getText() === 't') })()
      const label = ts.isPropertyAssignment(n.parent ?? n) && /^(label|title|text|note|help|message|english)$/.test((n.parent as ts.PropertyAssignment).name.getText())
      if (s && !/var\(|px|rem|flex|rounded|text-|[;<>]|^\w+:\s|=>/.test(s) && !/matches|test|split|join|includes/.test(call) && (inT || label || (/^["“]?[A-Z{]/.test(s) && / /.test(s.trim()) && s.replace(/\{\w+\}/g, '').trim().length > 5)))
        if (/[a-z]{2}/.test(s)) add(s)
      ts.forEachChild(n, visit)
    }
    const file = ts.createSourceFile(f, fs.readFileSync(f, 'utf8'), ts.ScriptTarget.Latest, true, f.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
    if (!/strings.en\.ts/.test(f)) ts.forEachChild(file, visit)
  }
  // Of the shared copy only what the code uses.
  const source = code.filter((f) => !/strings.en\.ts/.test(f)).map((f) => fs.readFileSync(f, 'utf8')).join('\n')
  for (const m of new Set(source.match(/\bS(\.\w+)+/g) ?? [])) { let v: unknown = S; for (const k of m.split('.').slice(1)) { const next = (v as Record<string, unknown>)?.[k]; if (next === undefined || typeof v === 'string') break; v = next } walk(v) }
  return out
}
export const missing = (): string[] => [...texts()].filter((s) => !hi[s] || !or[s])

if (process.argv[1] && /texts\.ts$/.test(process.argv[1])) {
  const all = [...texts()], open = missing()
  console.log(`${all.length} texts, ${open.length} without Hindi or Odia, ${open.join(' ').split(/\s+/).length} words`)
  if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(open, null, 1))
}
