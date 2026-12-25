import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import { seo } from './seo.ts'

/** The full address the quiz is published at. The links between languages, the preview image and the sitemap need it. */
const SITE_URL = 'https://nkyokoo.github.io/starwarssabercolorquiz/'

export default defineConfig({
  base: './', // Works in a subfolder too, such as https://example.com/quiz/.
  plugins: [vue(), tailwindcss(), seo(SITE_URL)],
})
