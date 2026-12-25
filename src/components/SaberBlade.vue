<script setup lang="ts">
import { motion, useReducedMotion } from 'motion-v'

/** Set the thickness where you use it, for example class="[--size:12px]". */
withDefaults(
  defineProps<{
    /** Blade color. */
    hex: string
    /** The Darksaber: a black blade with a white edge. */
    dark?: boolean
    /** How much of the blade is lit, from 0 to 100. */
    length?: number
    /** Seconds to wait before the blade ignites. */
    delay?: number
  }>(),
  { length: 100, delay: 0 },
)

const reducedMotion = useReducedMotion()
</script>

<template>
  <div class="flex items-center" :style="{ '--blade': hex }" aria-hidden="true">
    <!-- Hilt: grip, button and emitter -->
    <div
      class="relative h-[calc(var(--size)*1.5)] w-[calc(var(--size)*7)] flex-none overflow-hidden rounded-xs bg-linear-to-b from-[#dfe4ec] via-[#8d96a5] via-45% to-[#3b414d]"
    >
      <i class="absolute inset-y-0 start-[6%] w-[45%] bg-[repeating-linear-gradient(90deg,#15181f_0_4px,transparent_4px_9px)]" />
      <i class="absolute inset-y-1/4 start-[68%] w-[calc(var(--size)*0.7)] rounded-xs bg-[#c8372d]" />
      <i class="absolute inset-y-0 end-0 w-[12%] bg-[#d9dee7]" />
    </div>

    <div class="min-w-0 flex-1">
      <motion.div
        v-if="length > 0"
        class="h-(--size) rounded-e-full"
        :class="dark ? 'bg-[#050508] shadow-darksaber' : 'bg-blade-x shadow-blade'"
        :initial="{ width: '0%' }"
        :animate="{ width: `${length}%` }"
        :transition="reducedMotion ? { duration: 0 } : { type: 'spring', duration: 0.8, bounce: 0, delay }"
      />
    </div>
  </div>
</template>
