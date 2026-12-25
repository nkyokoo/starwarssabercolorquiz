<script setup lang="ts">
import { motion } from 'motion-v'

withDefaults(defineProps<{ variant?: 'button' | 'start' | 'link' }>(), { variant: 'button' })

const surface = 'min-h-[38px] py-1 text-ink enabled:hover:brightness-150 transition-[filter]'
const variants = {
  button: `${surface} surface-button disabled:surface-disabled disabled:text-ink/34`,
  start: `${surface} surface-button surface-wide px-[23px] text-action`,
  link: 'min-h-[25px] text-start text-action text-accent underline underline-offset-3 hover:text-ink',
}
</script>

<template>
  <motion.button
    :while-press="{ scale: 0.96 }"
    class="cursor-pointer outline-offset-5 outline-accent focus-visible:outline-2 disabled:cursor-not-allowed"
    :class="variants[variant]"
  >
    <slot />
  </motion.button>
</template>
