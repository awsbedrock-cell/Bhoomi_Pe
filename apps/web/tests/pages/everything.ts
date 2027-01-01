/**
 * Opens every page as each role that may see it, presses every button and sends every form.
 * The web and the phone use the same walk; each hands in how it shows a page (`mount` returns the page's own part of the screen).
 */
import { act, cleanup, fireEvent } from '@testing-library/react'
import { appendFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { pages } from '@shared/pages'
import { setDevice } from '@shared/lib/device'
import { setLanguage } from '@shared/lib/i18n'
import { setNavigator } from '@shared/lib/nav'
import { persist } from '@shared/lib/persist'
import { routesFor, visitors } from '@shared/testing/visit'
import { reloadDrafts } from '@shared/store/draft'
import { signInPersona } from '@shared/store/session'
import { db, version } from '@shared/store/store'
import type { SitePage } from '@shared/view/types'

type Walk = { mount: (page: SitePage, at: string) => HTMLElement | null; title: (root: HTMLElement) => number }
const log = process.env.PRESS_LOG
const RAW = /undefined|\[object|NaN|Invalid Date|\{ctx|\{[a-zA-Z_.]+\}/
// Message templates are shown with their {places} on purpose, to the staff who write them.
const rawOf = (page: SitePage) => (['support-articles-and-run-books', 'complaint-details'].includes(page.id) ? /undefined|\[object|NaN|Invalid Date|\{ctx/ : RAW)
let outside = 0
const went: string[] = []
const errors: string[] = []
export function watch(): void {
  beforeEach(() => {
    errors.length = 0
    vi.spyOn(console, 'error').mockImplementation((...a) => { const said = a.map(String).join(' ').slice(0, 300); if (!/not wrapped in act/.test(said)) errors.push(said) })
    setDevice({ copy: async () => { outside += 1; return true }, open: () => { outside += 1 }, save: () => { outside += 1 }, pickPhoto: async () => { outside += 1; return null }, pickVideo: async () => { outside += 1; return null }, origin: () => 'https://test', google: async () => { outside += 1; return '' } })
    setNavigator({ go: (to) => { went.push(to) }, replace: (to) => { went.push(to) }, back: (to) => { went.push(to) } })
  })
  afterEach(cleanup)
}
const settle = () => act(async () => { await Promise.resolve(); await Promise.resolve() })
const part = (i: number, of: number) => pages.filter((_, n) => n % of === i)
const MINUTE = 60_000

/** A page opens for everybody it is for, with one title, and shows nothing raw. */
export function openEvery({ mount, title }: Walk, i = 0, of = 1): void {
  describe(`every page opens (${i + 1}/${of})`, () => {
    for (const page of part(i, of)) {
      it(page.id, () => {
        const seen = visitors(page)
        expect(seen.length, 'somebody can open this page').toBeGreaterThan(0)
        let found = 0
        for (const persona of seen) {
          signInPersona(persona)
          for (const at of routesFor(page)) {
            found += 1
            const root = mount(page, at)
            const who = `${page.id} as ${persona} at ${at}`
            expect(root, who).toBeTruthy()
            const text = document.body.textContent ?? ''
            expect(text, who).not.toMatch(rawOf(page))
            expect(title(root as HTMLElement), `${who}: one title`).toBe(1)
            expect(text, who).not.toMatch(/This page is not for your account|We cannot find this/)
            cleanup()
          }
        }
        expect(found, `a record this page can show (${page.route})`).toBeGreaterThan(0)
        expect([...new Set(errors)], page.id).toEqual([])
      }, MINUTE)
    }
  })
}

const WORD: Record<string, string> = { mobile: '9876512345', email: 'test@example.com', pincodes: '751001', company: 'Test Company' }
/** Gives every field of the open form a value a person could type. */
function fill(root: ParentNode): void {
  for (const el of root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('input,textarea,select')) {
    if (el.disabled || /search/i.test(el.type + (el.getAttribute('aria-label') ?? ''))) continue
    if (el instanceof HTMLSelectElement) { if (!el.value && el.options.length > 1) fireEvent.change(el, { target: { value: el.options[1].value } }) }
    else if (el.type === 'checkbox') { if (!(el as HTMLInputElement).checked) fireEvent.click(el) }
    else if (!el.value) {
      const name = el.name || (el.dataset.testid ?? '').replace('field-', '')
      const value = el.type === 'date' ? '2027-03-10' : el.inputMode === 'decimal' ? '12' : el.type === 'tel' || el.inputMode === 'tel' ? WORD.mobile : el.inputMode === 'numeric' ? '123456' : WORD[name] ?? (el.tagName === 'TEXTAREA' ? 'Words long enough for a reason in this test.' : 'Test words')
      fireEvent.change(el, { target: { value } })
    }
  }
  for (const group of root.querySelectorAll('[role=radiogroup],[role=group]')) {
    const opts = [...group.querySelectorAll<HTMLElement>('[role=radio],[role=checkbox]')]
    if (opts.length && !/Language/.test(group.getAttribute('aria-label') ?? '') && !opts.some((o) => o.getAttribute('aria-checked') === 'true')) fireEvent.click(opts[0])
  }
  for (const el of root.querySelectorAll<HTMLElement>('[role=checkbox]')) if (!el.closest('[role=group]') && el.getAttribute('aria-checked') !== 'true') fireEvent.click(el)
  // The phone's drop-downs open a sheet with the choices.
  for (const el of [...root.querySelectorAll<HTMLElement>('[role=combobox]')]) {
    fireEvent.click(el)
    const sheet = [...document.querySelectorAll<HTMLElement>('[role=dialog]')].pop()
    const first = sheet?.querySelector<HTMLElement>('[role=radio]')
    if (first) fireEvent.click(first)
  }
}
const buttons = (root: ParentNode) => [...root.querySelectorAll<HTMLElement>('button:not([disabled]),[role=button]:not([aria-disabled=true]):not(button),[role=radio]:not(button),[role=checkbox]:not(button)')].filter((b) => !b.closest('[role=navigation]'))
const nameOf = (b: HTMLElement) => (b.getAttribute('aria-label') ?? b.textContent ?? '').trim()

/** Every button does something, every form can be sent; refusals are shown in words. */
export function pressEvery({ mount }: Walk, i = 0, of = 1): void {
  describe(`every button and form works (${i + 1}/${of})`, () => {
    for (const page of part(i, of)) {
      it(page.id, async () => {
        const raw = rawOf(page)
        const dead: string[] = []
        const done = new Set<string>()
        for (const persona of visitors(page)) {
          signInPersona(persona)
          for (const at of routesFor(page, 4)) {
            const open = () => {
              cleanup()
              db.reset()
              persist.remove('draft:land')
              reloadDrafts()
              signInPersona(persona)
              return mount(page, at)
            }
            const first = open()
            if (!first) continue
            const names = buttons(first).map((b, n) => ({ n, name: nameOf(b) }))
            expect(names.filter((x) => !x.name), `${page.id}: a button without a name`).toEqual([])
            for (const { n, name } of names) {
              const key = `${persona}|${name}`.replace(/[\d,.]+/g, '#')
              if (done.has(key)) continue
              done.add(key)
              const root = open()
              const b = root && buttons(root)[n]
              if (!root || !b) continue
              // A choice that is made already may stay as it is.
              if (['aria-pressed', 'aria-checked', 'aria-selected'].some((a) => b.getAttribute(a) === 'true') || b.getAttribute('aria-current')) continue
              const where = `${page.id} as ${persona} at ${at}: “${name}”`
              const look = () => `${document.body.innerHTML}|${version()}|${went.length}|${outside}`
              const before = look()
              const alerts = root.querySelectorAll('[role=alert]').length
              fireEvent.click(b)
              await settle()
              expect(document.body.textContent ?? '', where).not.toMatch(raw)
              const box = document.querySelector<HTMLElement>('[role=dialog]')
              if (box) {
                fill(box)
                const send = box.querySelector<HTMLElement>('[data-step="confirm-step"],[data-testid="confirm-step"]')
                if (send) { fireEvent.click(send); await settle() }
              } else if (look() === before || root.querySelectorAll('[role=alert]').length > alerts) {
                fill(root)
                const again = buttons(root)[n]
                if (again) { fireEvent.click(again); await settle() }
              }
              expect(document.body.textContent ?? '', where).not.toMatch(raw)
              if (look() === before) dead.push(where)
              const problems = [...document.querySelectorAll('[role=alert]')].map((x) => x.textContent).join(' / ')
              if (log) appendFileSync(log, `${where} → ${problems ? `REFUSED ${problems}` : 'ok'} ${went.slice(-1)[0] ?? ''}\n`)
            }
          }
        }
        expect(dead, 'buttons that do nothing').toEqual([])
        expect([...new Set(errors)], page.id).toEqual([])
      }, 4 * MINUTE)
    }
  })
}

/** Another language changes the words of the open page at once, without opening it again. */
export function speakEvery({ mount }: Walk, i = 0, of = 1): void {
  describe(`every page speaks Hindi and Odia (${i + 1}/${of})`, () => {
    for (const page of part(i, of)) {
      it(page.id, () => {
        const persona = visitors(page).find((p) => { signInPersona(p); return routesFor(page).length > 0 })
        signInPersona(persona ?? 'per-guest')
        const root = mount(page, routesFor(page)[0])
        const words = () => document.body.textContent ?? ''
        expect(root).toBeTruthy()
        act(() => setLanguage('HI'))
        expect(words(), `${page.id} in Hindi`).toMatch(/[\u0900-\u097F]{3}/)
        act(() => setLanguage('OD'))
        expect(words(), `${page.id} in Odia`).toMatch(/[\u0B00-\u0B7F]{3}/)
        expect(words(), page.id).not.toMatch(rawOf(page))
        act(() => setLanguage('EN'))
      }, MINUTE)
    }
  })
}
