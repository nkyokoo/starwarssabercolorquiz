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
      class="text-[clamp(22px,4vw,30px)] text-accent outline-none"
    >
      {{ text.text }}
    </h1>
    <div class="my-4 grid gap-2" role="radiogroup" :aria-labelledby="`question-${question.id}`">
      <motion.label
        v-for="(option, index) in question.options"
        :key="option.id"
        class="surface-option relative flex min-h-20 cursor-pointer items-center gap-2 py-3 ps-[26px] pe-[42px] outline-offset-5 outline-accent transition-[filter] hover:brightness-125 active:scale-[0.985] has-checked:surface-option-selected has-focus-visible:outline-2"
        :initial="{ opacity: 0, y: 12 }"
        :animate="{ opacity: 1, y: 0, transition: { duration: 0.25, delay: 0.05 * index } }"
      >
        <input
          type="radio"
          class="grid size-[27px] flex-none cursor-pointer appearance-none place-content-center rounded-full border border-control bg-control/70 inset-shadow-control outline-none before:size-3 before:scale-0 before:rounded-full before:bg-ink before:transition-transform checked:before:scale-100"
          :name="question.id"
          :value="option.id"
          :checked="option.id === selected"
          @change="emit('choose', question.id, option.id)"
        />
        <span class="min-w-0 text-[clamp(17px,2.6vw,20px)]">{{ text.options[option.id] }}</span>
      </motion.label>
    </div>
  </motion.div>
</template>
