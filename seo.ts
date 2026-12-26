import type { Plugin } from 'vite'
import type { Locale, Messages } from './src/index.ts'
import { languageTag, textDirection } from './src/locales/language.ts'
import names from './src/locales/names.json' with { type: 'json' }

const locales = Object.keys(names).sort() as Locale[]

async function readTexts(locale: Locale): Promise<Messages['ui']> {
  const file = new URL(`./src/locales/${locale}.json`, import.meta.url)
  return (await import(file.href, { with: { type: 'json' } })).default.ui
}

const escape = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')

/** Search engines do not know `es-419`, so that page is offered for all Spanish outside Spain. */
const hreflang = (locale: Locale) => (locale === 'es-419' ? 'es' : languageTag(locale))

/**
 * Gives every language its own page, such as `de/`, with what search engines and link
 * previews read. The main page is in English until `App.vue` picks the visitor's language.
 * The parts that need a full address are left out while `siteUrl` is empty.
 */
export function seo(siteUrl: string): Plugin {
  // The slash keeps the last folder of an address such as https://example.com/quiz.
  const home = siteUrl && new URL(siteUrl.replace(/\/*$/, '/')).href

  /**
   * The address search engines should list for a language. For English that is the main page,
   * because they see the same text there as on `en/` and should not have to choose.
   */
  const listed = (locale: Locale) => (locale === 'en' ? home : `${home}${locale}/`)

  /** Fills in index.html for one language, or for the main page. */
  async function fillPage(html: string, locale?: Locale): Promise<string> {
    const { pageTitle, pageDescription, introTitle } = await readTexts(locale ?? 'en')
    const meta = (key: 'name' | 'property', value: string, content: string) =>
      `<meta ${key}="${value}" content="${escape(content)}" />`
    const alternate = (language: string, href: string) =>
      `<link rel="alternate" hreflang="${language}" href="${href}" />`

    const tags = [
      `<title>${escape(`${introTitle} | ${pageTitle}`)}</title>`,
      meta('name', 'description', pageDescription),
      meta('property', 'og:type', 'website'),
      meta('property', 'og:site_name', pageTitle),
      meta('property', 'og:title', introTitle),
      meta('property', 'og:description', pageDescription),
      meta('name', 'twitter:card', 'summary_large_image'),
    ]
    if (home) {
      const address = listed(locale ?? 'en')
      tags.push(
        `<link rel="canonical" href="${address}" />`,
        ...locales.map((other) => alternate(hreflang(other), listed(other))),
        alternate('x-default', home),
        meta('property', 'og:url', address),
        meta('property', 'og:image', `${home}preview.png`),
        meta('property', 'og:image:width', '1200'),
        meta('property', 'og:image:height', '630'),
      )
    }

    // For crawlers that do not run scripts. Browsers that do never show it.
    const noscript = `<noscript><h1>${escape(introTitle)}</h1><p>${escape(pageDescription)}</p></noscript>`
    // App.vue reads data-locale to know which language the address asks for.
    const language = locale
      ? `<html lang="${languageTag(locale)}" dir="${textDirection(locale)}" data-locale="${locale}"`
      : '<html lang="en"'
    return html
      .replace('<html lang="en"', () => language)
      .replace('</head>', () => `  ${tags.join('\n    ')}\n  </head>`)
      .replace('<div id="app">', () => `${noscript}\n    <div id="app">`)
  }

  return {
    name: 'seo',
    enforce: 'post',

    // The dev server makes each page when it is asked for. The build makes them all below.
    transformIndexHtml(html, { server, originalUrl }) {
      if (!server) return
      const folder = originalUrl?.split(/[/?#]/)[1]
      return fillPage(html, locales.find((locale) => locale === folder))
    },

    async generateBundle(_, bundle) {
      const main = bundle['index.html']
      if (main?.type !== 'asset') return this.error('index.html is missing from the build')
      const html = String(main.source)
      main.source = await fillPage(html)
      for (const locale of locales) {
        this.emitFile({
          type: 'asset',
          fileName: `${locale}/index.html`,
          // These pages are one folder down from the files they load.
          source: await fillPage(html.replaceAll('="./', '="../'), locale),
        })
      }

      if (!home) return
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${locales.map((locale) => `  <url><loc>${listed(locale)}</loc></url>`).join('\n')}
</urlset>
`,
      })

      // Crawlers only read robots.txt at the root of a domain.
      if (new URL(home).pathname !== '/') return
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${home}sitemap.xml\n`,
      })
    },
  }
}
