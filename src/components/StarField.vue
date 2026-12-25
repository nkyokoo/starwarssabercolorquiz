<script setup lang="ts">
import { acquireDevice, mountShaderRuntime } from '@figma/expressive-components/runtime'
import type { Shader } from '@figma/expressive-components/runtime'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { manifest, render, setup } from '../shaders/nebula'

/**
 * The starfield from the design, drawn with WebGPU. In a browser without WebGPU nothing
 * is drawn here and the simpler stars on the page body show instead.
 */
const nebula: Shader = {
  setup,
  render,
  manifest,
  params: {
    colorA: { r: 0.5, g: 0.2, b: 0.8, a: 1 },
    colorB: { r: 0.1, g: 0.3, b: 0.9, a: 1 },
    colorC: { r: 0.8, g: 0.1, b: 0.5, a: 1 },
    starDensity: 0.1,
    brightness: 0.05,
    seed: 17,
    travel: 0,
    center: { x: 50, y: 50 },
  },
}

const canvas = ref<HTMLCanvasElement | null>(null)
const failed = ref(false)
let stop: (() => void) | undefined
let unmounted = false

function fail(error: unknown) {
  if (unmounted) return
  console.info('Showing the simple starfield instead.', error)
  failed.value = true
}

onMounted(async () => {
  try {
    const device = await acquireDevice()
    if (unmounted || !canvas.value) return
    void device.lost.then(fail)
    const runtime = mountShaderRuntime({
      canvas: canvas.value, device, hasChildren: false, setError: fail,
    })
    stop = runtime.cancel
    if (!runtime.ready) return
    const removeShaders = runtime.setShaders([nebula])
    stop = () => {
      removeShaders?.()
      runtime.cancel()
    }
    runtime.observe()
  } catch (error) {
    fail(error)
  }
})

onBeforeUnmount(() => {
  unmounted = true
  stop?.()
})
</script>

<template>
  <!-- As tall as the screen without the browser's bars, so the stars don't rescale when the bars move. -->
  <canvas v-if="!failed" ref="canvas" class="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh w-full" aria-hidden="true" />
</template>
