<script setup lang="ts">
import { motion, MotionConfig, useReducedMotion } from 'motion-v'
import { computed, nextTick, ref, watch, watchEffect } from 'vue'
import { format, languageTag, useLightsaberQuiz, useMessages } from '.'
import type { Locale } from '.'
import BaseButton from './components/BaseButton.vue'
import LanguageList from './components/LanguageList.vue'
import LanguagePicker from './components/LanguagePicker.vue'
import QuestionCard from './components/QuestionCard.vue'
import SaberBlade from './components/SaberBlade.vue'
import SaberShowcase from './components/SaberShowcase.vue'
import StarField from './components/StarField.vue'

const {
  status, currentQuestion, selectedOptionId, progress, canGoBack, canGoNext,
  isLastQuestion, result, start, answer, next, back, reset,
} = useLightsaberQuiz({ shuffle: 'options', storageKey: 'lightsaber-quiz' })

const heading = ref<HTMLElement | null>(null)
const confirmingRestart = ref(false)

/** Where the code can be found. The start screen leaves the sentence out while this is empty. */
const SOURCE_URL = 'https://github.com/nkyokoo/starwarssabercolorquiz'

// The blade grows with every answer. It stays neutral so it gives nothing away.
const NEUTRAL_BLADE = '#a9c4e8'

/** The language the address asks for, such as `de` for `/de/`. The main page has none. */
const addressLocale = document.documentElement.dataset.locale as Locale | undefined
const home = new URL(addressLocale ? '..' : '.', location.href)

// Spell out the tab icon's address, or it is lost when pickLocale changes the page's address.
const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
if (icon) icon.href = icon.href

const {
  locale, direction: textDirection, messages, isReady, setLocale,
} = useMessages({ storageKey: 'lightsaber-quiz-language', initialLocale: addressLocale })

const localeAddress = (id: Locale) => new URL(`${id}/`, home).href

/** Switches language in place, so the answers stay, and shows that language's address. */
async function pickLocale(wanted: Locale): Promise<boolean> {
  const shown = await setLocale(wanted)
  if (shown) history.replaceState(null, '', localeAddress(wanted))
  return shown
}

const language = computed(() => languageTag(locale.value))
const ui = computed(() => messages.value.ui)
watchEffect(() => {
  if (!isReady.value) return
  document.documentElement.lang = language.value
  document.documentElement.dir = textDirection.value
  document.title = `${ui.value.introTitle} | ${ui.value.pageTitle}`
  document.querySelector('meta[name="description"]')?.setAttribute('content', ui.value.pageDescription)
})

/** The text before and after the link to the code. */
const sourceText = computed(() => ui.value.sourceCode.split('{link}'))

/** The text on the result screen. */
const resultText = computed(() => {
  if (!result.value) return null
  const { color, runnerUp, isClose } = result.value
  const { colors: texts, wielders: names } = messages.value
  const text = texts[color.id]
  const wielders = color.wielders.map(({ id, continuity }) => {
    const name = names[id]!
    return continuity === 'legends' ? format(ui.value.legends, { name }) : name
  })
  return {
    title: `${text.name}: ${text.title}`,
    traits: isClose
      ? format(ui.value.closeSecond, { traits: text.traits, touch: texts[runnerUp.id].touch })
      : text.traits,
    description: text.description,
    details: [
      [ui.value.strength, text.strength],
      [ui.value.challenge, text.challenge],
      [ui.value.lore, text.lore],
      [ui.value.wielders, new Intl.ListFormat(language.value).format(wielders)],
    ],
  }
})

// New questions slide in from the side you are heading toward.
const direction = ref(1)
let lastMove = 0
function goNext() {
  // The second click of a double-click would skip a question that already has an answer.
  if (performance.now() - lastMove < 400) return
  lastMove = performance.now()
  direction.value = 1
  next()
}
function goBack() {
  direction.value = -1
  back()
}

/** In right-to-left languages, forward is to the left. */
const slideFrom = computed(() => (textDirection.value === 'rtl' ? -direction.value : direction.value))

const formatPercent = computed(() => {
  const formatter = new Intl.NumberFormat(language.value, { style: 'percent', numberingSystem: 'latn' })
  return (percent: number) => formatter.format(percent / 100)
})

// A whole `transform`, unlike `y`, is animated by the graphics chip and stays smooth on phones.
const reducedMotion = useReducedMotion()
const rise = (delay = 0) => ({
  initial: { opacity: 0, transform: `translateY(${reducedMotion.value ? 0 : 16}px)` },
  animate: { opacity: 1, transform: 'translateY(0px)' },
  transition: { duration: 0.3, delay },
})

// Move focus to the new heading so keyboard and screen reader users follow along.
// QuestionCard does the same for each question.
watch([status, () => currentQuestion.value?.id], async () => {
  confirmingRestart.value = false
  await nextTick()
  window.scrollTo(0, 0)
  heading.value?.focus({ preventScroll: true })
})
</script>

<template>
  <StarField />
  <MotionConfig v-if="isReady" reduced-motion="user">
    <main
      v-if="status === 'idle'"
      class="mx-auto flex w-full max-w-[880px] flex-col items-center px-gutter pt-[clamp(24px,15dvh,154px)] pb-[clamp(16px,6dvh,64px)] text-center"
    >
      <motion.div v-bind="rise()">
        <h1 ref="heading" tabindex="-1" class="text-title text-balance outline-none">
          {{ ui.introTitle }}
        </h1>
      </motion.div>
      <div class="my-[clamp(16px,4.7dvh,48px)] flex h-[35px] w-full max-w-[728px] items-center">
        <SaberShowcase class="w-full [--size:12px]" />
      </div>
      <motion.div v-bind="rise(0.05)">
        <BaseButton variant="start" class="min-w-[200px]" @click="start">{{ ui.start }}</BaseButton>
      </motion.div>
      <motion.p class="mt-[clamp(16px,3.2dvh,32px)] max-w-[589px]" v-bind="rise(0.1)">
        {{ ui.pageDescription }}
      </motion.p>
      <motion.p class="mt-4 max-w-[589px]" v-bind="rise(0.1)">
        {{ ui.disclaimer }}
        <template v-if="SOURCE_URL">
          {{ sourceText[0] }}<a :href="SOURCE_URL" class="text-accent underline hover:text-ink">GitHub</a>{{ sourceText[1] }}
        </template>
      </motion.p>
      <LanguageList class="mt-12" :label="ui.language" :locale="locale" :address="localeAddress" @pick="pickLocale" />
    </main>

    <main
      v-else-if="currentQuestion"
      class="mx-auto w-full max-w-[820px] px-gutter pt-top pb-[clamp(12px,6dvh,64px)]"
    >
      <LanguagePicker class="ms-auto" :label="ui.language" :locale="locale" :set-locale="pickLocale" />
      <p class="mt-gap flex flex-wrap justify-between gap-x-4 gap-y-1 text-option text-accent">
        <span>{{ messages.chapters[currentQuestion.chapter] }}</span>
        <span>{{ format(ui.progress, { current: progress.current, total: progress.total }) }}</span>
      </p>
      <div class="my-gap flex h-[clamp(18px,3.5dvh,35px)] max-w-[728px] items-center">
        <SaberBlade class="w-full [--size:clamp(9px,2.4dvw,12px)]" :hex="NEUTRAL_BLADE" :length="progress.percent" />
      </div>

      <form @submit.prevent="goNext">
        <QuestionCard
          :key="currentQuestion.id"
          :question="currentQuestion"
          :text="messages.questions[currentQuestion.id]!"
          :selected="selectedOptionId"
          :direction="slideFrom"
          @choose="answer"
        />
        <div class="flex justify-between gap-3">
          <BaseButton
            type="button"
            class="min-w-[125px] px-[clamp(19px,4dvw,34px)] text-action"
            :disabled="!canGoBack"
            @click="goBack"
          >
            {{ ui.back }}
          </BaseButton>
          <BaseButton
            type="submit"
            class="min-w-[125px] px-[clamp(19px,4dvw,34px)] text-action"
            :disabled="!canGoNext"
          >
            {{ isLastQuestion ? ui.seeResult : ui.next }}
          </BaseButton>
        </div>
      </form>

      <p v-if="confirmingRestart" class="mt-gap flex flex-wrap gap-x-6 gap-y-2 text-action text-soft">
        {{ ui.restartWarning }}
        <BaseButton variant="link" @click="reset">{{ ui.restartConfirm }}</BaseButton>
        <BaseButton variant="link" @click="confirmingRestart = false">{{ ui.restartCancel }}</BaseButton>
      </p>
      <BaseButton v-else variant="link" class="mt-gap" @click="confirmingRestart = true">
        {{ ui.restart }}
      </BaseButton>
    </main>

    <main
      v-else-if="result && resultText"
      class="mx-auto w-full max-w-[981px] px-gutter pt-top pb-[clamp(12px,6dvh,64px)]"
    >
      <LanguagePicker class="ms-auto" :label="ui.language" :locale="locale" :set-locale="pickLocale" />
      <div class="mx-auto my-gap flex h-[clamp(48px,7.7dvh,78.5px)] max-w-[764px] items-center">
        <SaberBlade
          class="w-full [--size:clamp(12px,2.4dvw,18px)]"
          :hex="result.color.hex"
          :dark="result.color.id === 'black'"
        />
      </div>

      <div class="grid gap-8 md:grid-cols-[605fr_304fr]">
        <motion.article class="min-w-0 text-body text-soft" v-bind="rise(0.05)">
          <h1 ref="heading" tabindex="-1" class="text-result text-accent outline-none">
            {{ resultText.title }}
          </h1>
          <p class="my-3">{{ resultText.traits }}</p>
          <p>{{ resultText.description }}</p>
          <dl class="mt-3 grid gap-5">
            <div v-for="[label, text] in resultText.details" :key="label">
              <dt class="text-accent">{{ label }}</dt>
              <dd class="mt-1.5 text-sm">{{ text }}</dd>
            </div>
          </dl>
        </motion.article>

        <motion.section class="min-w-0 text-body" aria-labelledby="ranking" v-bind="rise(0.1)">
          <h2 id="ranking" class="text-accent">{{ ui.ranking }}</h2>
          <ol class="my-3 grid grid-cols-[minmax(clamp(60px,16dvw,82px),auto)_1fr_auto] gap-x-2.5 gap-y-2">
            <li
              v-for="(entry, index) in result.ranking"
              :key="entry.color.id"
              class="col-span-3 grid min-h-[clamp(28px,3.75dvh,38px)] grid-cols-subgrid items-center"
            >
              <span class="text-soft">{{ messages.colors[entry.color.id].name }}</span>
              <SaberBlade
                class="[--size:clamp(6px,1.6dvw,8px)]"
                :hex="entry.color.hex"
                :dark="entry.color.id === 'black'"
                :length="entry.percent"
                :delay="0.2 + index * 0.04"
              />
              <span class="min-w-[clamp(46px,12dvw,60px)] text-end text-accent">{{ formatPercent(entry.percent) }}</span>
            </li>
          </ol>
          <p class="mb-4 text-sm text-soft">{{ ui.rankingNote }}</p>
          <BaseButton class="min-w-[125px] px-[14px] text-base" @click="start">{{ ui.again }}</BaseButton>
        </motion.section>
      </div>
    </main>
  </MotionConfig>
</template>
