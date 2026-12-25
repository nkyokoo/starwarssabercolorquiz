<script setup lang="ts">
import { languageNames, languageTag } from '..'
import type { Locale } from '..'

const props = defineProps<{
  label: string
  locale: Locale
  setLocale: (locale: Locale) => Promise<boolean>
}>()

async function pick(event: Event) {
  const select = event.target as HTMLSelectElement
  await props.setLocale(select.value as Locale)
  // If the language did not load, go back to showing the one in use.
  select.value = props.locale
}
</script>

<template>
  <div class="relative w-fit max-w-full">
    <img src="../assets/globe.svg" alt="" class="pointer-events-none absolute inset-y-0 start-[18px] my-auto" />
    <select
      :aria-label="label"
      :value="locale"
      translate="no"
      class="surface-button surface-wide field-sizing-content h-[38px] w-full max-w-full min-w-[194px] cursor-pointer appearance-none ps-[clamp(44px,13dvw,51px)] pe-[clamp(30px,10dvw,45px)] text-action text-ink outline-offset-5 outline-accent hover:brightness-150 focus-visible:outline-2"
      @change="pick"
    >
      <option
        v-for="(name, id) in languageNames"
        :key="id"
        :value="id"
        :lang="languageTag(id)"
        class="bg-ground text-ink"
      >
        {{ name }}
      </option>
    </select>
    <img src="../assets/chevron.svg" alt="" class="pointer-events-none absolute inset-y-0 end-[7px] my-auto" />
  </div>
</template>
