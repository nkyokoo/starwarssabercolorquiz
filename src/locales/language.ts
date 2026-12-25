import type { Locale } from '../composables/useMessages'

const RIGHT_TO_LEFT: readonly Locale[] = ['ar']

/** The full language tag for a locale, for `lang` attributes and `Intl`. */
export function languageTag(locale: Locale): string {
  if (locale === 'sr') return 'sr-Latn' // Plain `sr` means Cyrillic.
  if (locale === 'es') return 'es-ES'
  return locale
}

/** The text direction of a locale, for `dir` attributes. */
export function textDirection(locale: Locale): 'ltr' | 'rtl' {
  return RIGHT_TO_LEFT.includes(locale) ? 'rtl' : 'ltr'
}
