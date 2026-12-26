# Lightsaber color quiz

An unofficial Star Wars fan quiz: answer 30 questions and find out which of 8 lightsaber colors
fits your personality. It is a website made with Vue 3 and TypeScript, in 35 languages.

**[Take the quiz](https://nkyokoo.github.io/starwarssabercolorquiz/)**

![Eight lightsabers, one in each of the quiz's colors](public/preview.png)

- **Eight results:** blue, green, purple, yellow, orange, red, white and black (the Darksaber).
  Each comes with a description, its lore, who wielded it, and how well you matched every color.
- **A story in six chapters,** from the Gathering on Ilum to the end of the war.
- **Your language:** the quiz follows the browser's language, and you can change it at any time.
- **Saved progress:** a reload continues where you left off.

## Run it

You need [Bun](https://bun.sh).

```sh
git clone https://github.com/nkyokoo/starwarssabercolorquiz.git
cd starwarssabercolorquiz
bun install
bun run dev
```

Then open http://localhost:5173/, or an address such as http://localhost:5173/de/ for one language.

| Command | What it does |
| --- | --- |
| `bun run dev` | Starts the site on your computer and updates it as you edit |
| `bun run build` | Makes the finished site in `dist` |
| `bun run test` | Checks the types and runs the tests (`bun test` would skip the type check) |

## Publish it

The quiz is at https://nkyokoo.github.io/starwarssabercolorquiz/.

1. To publish your own version, put its full address in `SITE_URL` in `vite.config.ts`.
2. Run `bun run build` and upload the contents of `dist` to any static web host. A subfolder works too.

If `SITE_URL` is empty the site still works, but the build leaves out the preview image for shared
links, the canonical and `hreflang` links, and `sitemap.xml`. It makes a `robots.txt` only for a
site at the root of a domain, because crawlers do not read one in a subfolder.

Every language has its own page, such as `/de/` or `/pt-BR/`. The main address shows the language
the visitor picked before, or else the browser's. Picking a language changes the address without a
reload, so the answers stay.

Search engines are told to list the main address for English, because `/en/` has the same text.

`seo.ts` makes these pages and their tags for search engines and link previews. The title is
`introTitle` and `pageTitle`, and the description is `pageDescription`, in the language files, and the preview image is
`public/preview.png`.

The link to the code on the start screen is `SOURCE_URL` in `src/App.vue`. Change it if you publish
your own version, or empty it to leave the link out.

## Where things are

| Path | What is in it |
| --- | --- |
| `src/App.vue` | The start, question and result screens |
| `src/components/` | Their parts, such as the blade, the language list, the language box and the starfield |
| `src/style.css` | Tailwind CSS theme: colors, fonts and the cut-corner shapes |
| `src/data/` | The questions, the colors behind each answer, and the 8 results |
| `src/locales/` | All text, one file per language |
| `src/engine/`, `src/composables/` | The quiz logic, which works without the page |
| `src/shaders/nebula.ts` | The starfield, exported from the Figma design |
| `seo.ts` | The language pages, tags and sitemap |
| `tests/` | Tests for the scoring, the quiz logic and the language files |

The look follows a Figma design, and the animations use Motion. The starfield needs a browser with
WebGPU; others show simpler stars.

## Change the questions

The text is in `src/locales`, in every language file. The colors behind each answer are in
`src/data/questions.ts`. To keep the quiz fair, each question uses all 8 colors once, and every
color is the primary one 15 times. The tests check both.

Keep the question and option ids the same once people are using the quiz, because their saved
answers refer to them.

## Languages

`ar`, `bg`, `cs`, `da`, `de`, `el`, `en`, `es`, `es-419`, `fi`, `fr`, `hi`, `hr`, `hu`, `id`, `is`,
`it`, `ja`, `ko`, `nb`, `nl`, `pl`, `pt-BR`, `pt-PT`, `ro`, `ru`, `sq`, `sr`, `sv`, `th`, `tr`,
`uk`, `vi`, `zh-Hans`, `zh-Hant`

English is used when the browser asks for none of these. Some browser languages share a file:

- Spanish outside Spain gets `es-419`, and Portuguese outside Brazil gets `pt-PT`.
- Bosnian gets the Croatian file, and all Norwegian gets Bokmål (`nb`).
- Serbian is in Latin script.

To add a language:

1. Copy `src/locales/en.json` and translate the texts, but not the keys or the words in `{braces}`.
2. Add it to `locales` in `src/composables/useMessages.ts`.
3. Add its own name for itself to `src/locales/names.json`.
4. If it is written from right to left, add it to `RIGHT_TO_LEFT` in `src/locales/language.ts`.
5. Check that the fonts in `src/style.css` have its letters.
6. Run `bun run test`, which finds missing texts.

## Scoring

Each answer gives 2 points to a primary color and 1 to a secondary color. A color's percentage is
its points out of the most it could get, so the eight percentages do not add up to 100.

When the top two are within 5 percentage points (`isClose`), the result also mentions the second one, as in
"with a touch of green". Ties go to the color with more primary picks, then to the one favored by
the latest question that tells them apart.

## Use the quiz in another Vue project

The quiz logic has no interface of its own, so you can put your own design on it. Copy `index.ts`,
`types.ts`, `composables`, `data`, `engine` and `locales` from `src/` into your project, for example
into `src/quiz/`. It needs Vue 3.3 or later.

<details>
<summary>Example component</summary>

```vue
<script setup lang="ts">
import { format, useLightsaberQuiz, useMessages } from './quiz'

const {
  status, currentQuestion, selectedOptionId, progress, canGoBack, canGoNext,
  isLastQuestion, result, start, answer, next, back,
} = useLightsaberQuiz({ storageKey: 'lightsaber-quiz' })
const { messages, isReady } = useMessages()
</script>

<template>
  <p v-if="!isReady" />

  <button v-else-if="status === 'idle'" @click="start">{{ messages.ui.start }}</button>

  <section v-else-if="currentQuestion">
    <p>{{ messages.chapters[currentQuestion.chapter] }}</p>
    <p>{{ format(messages.ui.progress, { current: progress.current, total: progress.total }) }}</p>
    <h2>{{ messages.questions[currentQuestion.id].text }}</h2>
    <button
      v-for="option in currentQuestion.options"
      :key="option.id"
      :aria-pressed="option.id === selectedOptionId"
      @click="answer(option.id)"
    >
      {{ messages.questions[currentQuestion.id].options[option.id] }}
    </button>
    <button :disabled="!canGoBack" @click="back">{{ messages.ui.back }}</button>
    <button :disabled="!canGoNext" @click="next">
      {{ isLastQuestion ? messages.ui.seeResult : messages.ui.next }}
    </button>
  </section>

  <section v-else-if="result">
    <h2>{{ messages.colors[result.color.id].name }}: {{ messages.colors[result.color.id].title }}</h2>
    <p>{{ messages.colors[result.color.id].description }}</p>
    <p>{{ messages.colors[result.color.id].lore }}</p>
    <ol>
      <li v-for="entry in result.ranking" :key="entry.color.id">
        {{ messages.colors[entry.color.id].name }} {{ entry.percent }}%
      </li>
    </ol>
    <button @click="start">{{ messages.ui.again }}</button>
  </section>
</template>
```

</details>

### Options of `useLightsaberQuiz`

| Option | Default | What it does |
| --- | --- | --- |
| `shuffle` | `false` | Randomizes the order on each start: `true` for questions and options, `'options'` to keep the questions in story order |
| `storageKey` | none | Saves progress in localStorage, so a reload resumes the quiz |
| `questions`, `colors` | built in | Replaces the quiz content |

### What `useLightsaberQuiz` returns

State (refs):

- `status`: `'idle'`, `'active'` or `'complete'`
- `currentQuestion`: `{ id, chapter, options }`, or `null` when not active
- `selectedOptionId`: the answer to the current question, or `null`
- `answers`: question id to option id
- `progress`: `{ current, answered, total, percent }`
- `isLastQuestion`, `canGoBack`, `canGoNext`
- `result`: `null` until complete, then `{ color, runnerUp, isClose, ranking }`

Actions: `start()`, `answer(optionId)`, `next()`, `back()`, `reset()`.
All but `start` and `reset` return `false` when the action is not allowed.

### What `useMessages` returns

- `messages`: all the text
- `locale`: the language code
- `direction`: `'rtl'` for Arabic, otherwise `'ltr'`
- `setLocale(locale)`: switches language, and resolves to `false` if the file did not load or
  another language was picked meanwhile
- `isReady`: `false` until the text has loaded, so English does not flash by first

It takes two options: `storageKey` remembers the language picked with `setLocale`, and
`initialLocale` starts in a set language. `languageNames` has each language's own name, for a language menu.

The types in `src/types.ts` are exported too, for example `QuizResult`, `Question` and `ColorId`.

## About the lore

The `lore` texts are background from Star Wars, and each wielder is marked as canon or Legends. The
personality for each color is this quiz's own reading. Orange has no fixed meaning in canon, so its
link to the Wayseekers is an invention of this quiz.

This is a fan project. It is not affiliated with or endorsed by Lucasfilm or Disney.
