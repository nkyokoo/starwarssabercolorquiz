<script setup lang="ts">
import { useReducedMotion } from 'motion-v'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { colors } from '..'
import SaberBlade from './SaberBlade.vue'

/** One saber that ignites in each of the quiz's colors in turn. */
const index = ref(0)
const color = computed(() => colors[index.value]!)
const reducedMotion = useReducedMotion()

let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  timer = setInterval(() => {
    if (!reducedMotion.value) index.value = (index.value + 1) % colors.length
  }, 3000)
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <SaberBlade :key="color.id" :hex="color.hex" :dark="color.id === 'black'" />
</template>
