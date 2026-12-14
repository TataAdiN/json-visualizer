<script setup lang="ts">
import { computed } from 'vue'
import { splitHighlightSegments } from '@/utils/textHighlight'

const props = defineProps<{
  text: string
  query: string
  caseSensitive: boolean
  enabled: boolean
}>()

const segments = computed(() => {
  if (!props.enabled || !props.query.trim()) {
    return [{ text: props.text, isMatch: false }]
  }
  return splitHighlightSegments(props.text, props.query, props.caseSensitive)
})
</script>

<template>
  <template v-for="(segment, index) in segments" :key="index">
    <mark v-if="segment.isMatch" class="search-match">{{ segment.text }}</mark>
    <template v-else>{{ segment.text }}</template>
  </template>
</template>
