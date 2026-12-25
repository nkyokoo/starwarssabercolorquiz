<script setup lang="ts">
import { motion } from 'motion-v'
import { onMounted, ref } from 'vue'
import type { Question, QuestionText } from '..'

defineProps<{
  question: Question
  text: QuestionText
  selected: string | null
  /** 1 slides in from the right, -1 from the left. */
  direction: number
}>()
const emit = defineEmits<{ choose: [questionId: string, optionId: string] }>()

const heading = ref<HTMLElement | null>(null)
onMounted(() => heading.value?.focus({ preventScroll: true }))
</script>

<template>
  <motion.div
    :initial="{ opacity: 0, x: 40 * direction }"
    :animate="{ opacity: 1, x: 0 }"
    :exit="{ opacity: 0, transition: { duration: 0.12 } }"
    :transition="{ duration: 0.3, ease: 'easeOut' }"
  >
    <h1
      :id="`question-${question.id}`"
      ref="heading"
      tabindex="-1"
      class="text-question text-accent outline-none"
    >
      {{ text.text }}
    </h1>
    <div class="my-gap grid gap-[clamp(6px,0.8dvh,8px)] sideways:grid-cols-2" role="radiogroup" :aria-labelledby="`question-${question.id}`">
      <motion.label
        v-for="(option, index) in question.options"
        :key="option.id"
        class="surface-option relative flex min-h-[clamp(48px,7.9dvh,80px)] cursor-pointer items-center gap-2 py-[clamp(5px,1.2dvh,12px)] ps-[clamp(13px,3.4dvw,26px)] pe-[clamp(18px,5.4dvw,42px)] outline-offset-5 outline-accent transition-[filter] hover:brightness-125 active:scale-[0.985] has-checked:surface-option-selected has-focus-visible:outline-2"
        :initial="{ opacity: 0, y: 12 }"
        :animate="{ opacity: 1, y: 0, transition: { duration: 0.25, delay: 0.05 * index } }"
      >
        <input
          type="radio"
          class="grid size-[clamp(22px,5dvw,27px)] flex-none cursor-pointer appearance-none place-content-center rounded-full border border-control bg-control/70 inset-shadow-control outline-none before:size-3 before:scale-0 before:rounded-full before:bg-ink before:transition-transform checked:before:scale-100"
          :name="question.id"
          :value="option.id"
          :checked="option.id === selected"
          @change="emit('choose', question.id, option.id)"
        />
        <span class="min-w-0 text-option">{{ text.options[option.id] }}</span>
      </motion.label>
    </div>
  </motion.div>
</template>
