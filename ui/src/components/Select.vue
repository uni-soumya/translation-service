<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue: string
    options: string[]
    displayOptions?: string[]
    placeholder?: string
  }>(),
  {
    placeholder: 'Select an option...',
  }
)

defineEmits<{
  'update:modelValue': [value: string]
}>()
</script>

<template>
  <select
    :value="modelValue"
    @input="$emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
    class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
  >
    <option value="" disabled>{{ placeholder }}</option>
    <option
      v-for="(option, idx) in options"
      :key="idx"
      :value="option"
    >
      {{ displayOptions?.[idx] || option || 'N/A' }}
    </option>
  </select>
</template>

<style scoped>
</style>
