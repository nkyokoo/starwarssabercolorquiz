<script setup lang="ts">
import { languageNames, languageTag } from '..'
import type { Locale } from '..'

defineProps<{
  label: string
  locale: Locale
  address: (locale: Locale) => string
}>()
defineEmits<{ pick: [locale: Locale] }>()
</script>

<!-- Real links, because search engines follow them to find the other languages. -->
<template>
  <nav class="max-w-[720px] text-sm text-soft" :aria-label="label" translate="no">
    <ul class="flex flex-wrap justify-center gap-x-4">
      <li v-for="(name, id) in languageNames" :key="id">
        <a
          :href="address(id)"
          :lang="languageTag(id)"
          :hreflang="languageTag(id)"
          :aria-current="id === locale ? 'page' : undefined"
          class="inline-block py-1 outline-accent hover:text-ink hover:underline focus-visible:outline-2 aria-[current]:text-accent"
          @click.exact.prevent="$emit('pick', id)"
        >{{ name }}</a>
      </li>
    </ul>
  </nav>
</template>
