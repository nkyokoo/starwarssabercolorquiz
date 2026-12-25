import { afterEach, describe, expect, it, vi } from 'vitest'
import { colors, format, languageNames, locales, matchLocale, questions, useMessages } from '../src/index'
import type { Locale, Messages } from '../src/index'
import en from '../src/locales/en.json'

/** Every text in a language file, by its path, such as `ui.start`. */
function flatten(value: object, path = ''): Record<string, string> {
  return Object.assign(
    {},
    ...Object.entries(value).map(([key, child]) =>
      typeof child === 'string' ? { [path + key]: child } : flatten(child, `${path}${key}.`),
    ),
  )
}
const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort()
const english = flatten(en)

describe.each(Object.keys(locales) as Locale[])('language file %s', async (locale) => {
  const messages: Messages = await locales[locale]()
  const texts = flatten(messages)

  it('has the same texts and placeholders as English', () => {
    expect(Object.keys(texts).sort()).toEqual(Object.keys(english).sort())
    for (const [path, text] of Object.entries(texts)) {
      expect(text.trim(), path).not.toBe('')
      expect(placeholders(text), path).toEqual(placeholders(english[path]!))
    }
  })

  it('covers the quiz data exactly', () => {
    expect(Object.keys(messages.questions)).toEqual(questions.map((q) => q.id))
    for (const q of questions) {
      expect(messages.chapters[q.chapter], q.chapter).toBeTruthy()
      expect(Object.keys(messages.questions[q.id]!.options)).toEqual(q.options.map((o) => o.id))
    }
    expect(Object.keys(messages.colors)).toEqual(colors.map((c) => c.id))
    for (const { id } of colors.flatMap((c) => c.wielders)) {
      expect(messages.wielders[id], id).toBeTruthy()
    }
  })
})

describe('language choice', () => {
  afterEach(() => vi.unstubAllGlobals())

  it.each([
    [['da-DK', 'en'], 'da'],
    [['DA'], 'da'],
    [['et-EE', 'da', 'en'], 'da'],
    [['en-GB', 'da'], 'en'],
    [['es'], 'es'],
    [['es-ES'], 'es'],
    [['es-MX'], 'es-419'],
    [['es-419'], 'es-419'],
    [['pt'], 'pt-BR'],
    [['pt-BR'], 'pt-BR'],
    [['pt-PT'], 'pt-PT'],
    [['pt-AO'], 'pt-PT'],
    [['zh'], 'zh-Hans'],
    [['zh-CN'], 'zh-Hans'],
    [['zh-TW'], 'zh-Hant'],
    [['zh-HK'], 'zh-Hant'],
    [['zh-Hant-CN'], 'zh-Hant'],
    [['bs-BA'], 'hr'],
    [['sr-Cyrl-RS'], 'sr'],
    [['sv-SE'], 'sv'],
    [['nb-NO'], 'nb'],
    [['nn-NO', 'en'], 'nb'],
    [['no', 'en'], 'nb'],
    [['fi-FI'], 'fi'],
    [['is-IS'], 'is'],
    [['ar-EG'], 'ar'],
    [['', 'not a tag', 'constructor', 'et'], 'en'],
    [[], 'en'],
  ])('%j gives %s', (languages, expected) => {
    expect(matchLocale(languages)).toBe(expected)
  })

  it('uses the browser language and follows a change', async () => {
    const page = new EventTarget()
    vi.stubGlobal('window', page)
    vi.stubGlobal('navigator', { languages: ['ar-EG'] })
    const { locale, direction, messages, isReady } = useMessages()
    expect(isReady.value).toBe(false)
    await vi.waitFor(() => expect(isReady.value).toBe(true))
    expect(locale.value).toBe('ar')
    expect(direction.value).toBe('rtl')

    vi.stubGlobal('navigator', { languages: ['da-DK'] })
    page.dispatchEvent(new Event('languagechange'))
    await vi.waitFor(() => expect(locale.value).toBe('da'))
    expect(direction.value).toBe('ltr')
    expect(messages.value.colors.green.name).toBe('Grøn')
  })

  it('remembers a picked language over the browser language', async () => {
    const page = new EventTarget()
    const saved = new Map([['lang', 'constructor']])
    vi.stubGlobal('window', page)
    vi.stubGlobal('navigator', { languages: ['da'] })
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
    })
    const first = useMessages({ storageKey: 'lang' })
    await vi.waitFor(() => expect(first.locale.value).toBe('da'))

    // Only the last pick counts.
    expect(await Promise.all([first.setLocale('de'), first.setLocale('fr')])).toEqual([false, true])
    expect(saved.get('lang')).toBe('fr')

    const second = useMessages({ storageKey: 'lang' })
    await vi.waitFor(() => expect(second.locale.value).toBe('fr'))
    page.dispatchEvent(new Event('languagechange'))
    await new Promise((resolve) => setTimeout(resolve))
    expect(second.locale.value).toBe('fr')
  })

  it('starts in the language it is given until another is picked', async () => {
    const saved = new Map([['lang', 'fr']])
    vi.stubGlobal('window', new EventTarget())
    vi.stubGlobal('navigator', { languages: ['da'] })
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
    })
    const { locale, setLocale } = useMessages({ storageKey: 'lang', initialLocale: 'de' })
    await vi.waitFor(() => expect(locale.value).toBe('de'))
    expect(saved.get('lang')).toBe('fr') // Opening an address is not a pick.
    await setLocale('it')
    expect(locale.value).toBe('it')
    expect(saved.get('lang')).toBe('it')
  })

  it('names every language once', () => {
    expect(Object.keys(languageNames).sort()).toEqual(Object.keys(locales).sort())
    expect(new Set(Object.values(languageNames)).size).toBe(Object.keys(locales).length)
  })

  it('fills in placeholders', () => {
    expect(format('{a} of {b}, {c}', { a: 1, b: 30 })).toBe('1 of 30, {c}')
  })
})
