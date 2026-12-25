import { computed, getCurrentScope, onScopeDispose, readonly, ref, shallowRef } from 'vue'
import type { ColorId } from '../types'
import en from '../locales/en.json'
import { textDirection } from '../locales/language'
import names from '../locales/names.json'

export interface QuestionText {
  text: string
  /** Option id to text. */
  options: Record<string, string>
}

/** The contents of one language file. */
export interface Messages {
  ui: typeof en.ui
  chapters: Record<string, string>
  colors: Record<ColorId, typeof en.colors.blue>
  wielders: Record<string, string>
  questions: Record<string, QuestionText>
}

/**
 * Every language the quiz has. Only the one in use is downloaded.
 * To add a language, copy `en.json`, translate it, and list it here and in `names.json`.
 */
export const locales = {
  en: async () => en,
  ar: async () => (await import('../locales/ar.json')).default,
  bg: async () => (await import('../locales/bg.json')).default,
  cs: async () => (await import('../locales/cs.json')).default,
  da: async () => (await import('../locales/da.json')).default,
  de: async () => (await import('../locales/de.json')).default,
  el: async () => (await import('../locales/el.json')).default,
  es: async () => (await import('../locales/es.json')).default,
  'es-419': async () => (await import('../locales/es-419.json')).default,
  fi: async () => (await import('../locales/fi.json')).default,
  fr: async () => (await import('../locales/fr.json')).default,
  hi: async () => (await import('../locales/hi.json')).default,
  hr: async () => (await import('../locales/hr.json')).default,
  hu: async () => (await import('../locales/hu.json')).default,
  id: async () => (await import('../locales/id.json')).default,
  is: async () => (await import('../locales/is.json')).default,
  it: async () => (await import('../locales/it.json')).default,
  ja: async () => (await import('../locales/ja.json')).default,
  ko: async () => (await import('../locales/ko.json')).default,
  nb: async () => (await import('../locales/nb.json')).default,
  nl: async () => (await import('../locales/nl.json')).default,
  pl: async () => (await import('../locales/pl.json')).default,
  'pt-BR': async () => (await import('../locales/pt-BR.json')).default,
  'pt-PT': async () => (await import('../locales/pt-PT.json')).default,
  ro: async () => (await import('../locales/ro.json')).default,
  ru: async () => (await import('../locales/ru.json')).default,
  sq: async () => (await import('../locales/sq.json')).default,
  sr: async () => (await import('../locales/sr.json')).default,
  sv: async () => (await import('../locales/sv.json')).default,
  th: async () => (await import('../locales/th.json')).default,
  tr: async () => (await import('../locales/tr.json')).default,
  uk: async () => (await import('../locales/uk.json')).default,
  vi: async () => (await import('../locales/vi.json')).default,
  'zh-Hans': async () => (await import('../locales/zh-Hans.json')).default,
  'zh-Hant': async () => (await import('../locales/zh-Hant.json')).default,
} satisfies Record<string, () => Promise<Messages>>
export type Locale = keyof typeof locales

export const FALLBACK_LOCALE: Locale = 'en'

/** Finds the file for one browser language, such as `da` for `da-DK`. */
function findLocale(tag: string): Locale | undefined {
  let language, region, script
  try {
    // Fills in what the tag leaves out: `zh-TW` is written in Hant, `pt` means Brazil.
    ;({ language, region, script } = new Intl.Locale(tag).maximize())
  } catch {
    return undefined
  }
  if (language === 'zh') return script === 'Hant' ? 'zh-Hant' : 'zh-Hans'
  if (language === 'es') return region === 'ES' ? 'es' : 'es-419'
  if (language === 'pt') return region === 'BR' ? 'pt-BR' : 'pt-PT'
  if (language === 'bs') return 'hr'
  if (language === 'no' || language === 'nn') return 'nb'
  return Object.hasOwn(locales, language) ? (language as Locale) : undefined
}

/** The first language in the list that the quiz has. */
export function matchLocale(languages: readonly string[]): Locale {
  for (const tag of languages) {
    const locale = findLocale(tag)
    if (locale) return locale
  }
  return FALLBACK_LOCALE
}

/** Fills in placeholders such as `{total}`. */
export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (placeholder, key: string) =>
    String(values[key] ?? placeholder),
  )
}

/** What each language calls itself, in the order to list them. */
export const languageNames: Record<Locale, string> = names

export interface MessagesOptions {
  /** Remember the language picked with `setLocale` in localStorage under this key. */
  storageKey?: string
  /** Start in this language, whatever the browser's or the remembered one. */
  initialLocale?: Locale
}

/**
 * The quiz text in the browser's language, or the one picked with `setLocale`.
 * Follows along if the browser setting changes, until a language is picked.
 * Wait for `isReady` before showing text, or English may flash by first.
 */
export function useMessages({ storageKey, initialLocale }: MessagesOptions = {}) {
  const locale = ref<Locale>(FALLBACK_LOCALE)
  const messages = shallowRef<Messages>(en)
  const isReady = ref(false)
  const direction = computed(() => textDirection(locale.value))

  let picked = initialLocale ?? (storageKey ? loadPicked(storageKey) : null)
  let latest: Locale

  /** Switches to a language. Returns false if its file did not load or another was asked for since. */
  async function show(wanted: Locale): Promise<boolean> {
    latest = wanted
    try {
      const loaded = await locales[wanted]()
      if (latest !== wanted) return false
      messages.value = loaded
      locale.value = wanted
      return true
    } catch {
      return false // Keep the text we have.
    } finally {
      if (latest === wanted) isReady.value = true
    }
  }

  async function setLocale(wanted: Locale): Promise<boolean> {
    const shown = await show(wanted)
    if (shown) {
      picked = wanted
      if (storageKey) savePicked(storageKey, wanted)
    }
    return shown
  }

  function update() {
    const languages = typeof navigator === 'undefined' ? [] : (navigator.languages ?? [])
    void show(picked ?? matchLocale(languages))
  }
  update()

  if (typeof window !== 'undefined') {
    window.addEventListener('languagechange', update)
    if (getCurrentScope()) {
      onScopeDispose(() => window.removeEventListener('languagechange', update))
    }
  }

  return {
    locale: readonly(locale),
    /** Text direction, for the `dir` attribute. */
    direction,
    messages,
    isReady: readonly(isReady),
    setLocale,
  }
}

// Storage can be blocked. The picker still works then, the choice is just not remembered.
function savePicked(key: string, locale: Locale): void {
  try {
    localStorage.setItem(key, locale)
  } catch {
    // Not saved.
  }
}

function loadPicked(key: string): Locale | null {
  try {
    const saved = localStorage.getItem(key)
    return saved && Object.hasOwn(locales, saved) ? (saved as Locale) : null
  } catch {
    return null
  }
}
