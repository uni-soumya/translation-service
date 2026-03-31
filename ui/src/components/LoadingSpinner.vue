<script setup lang="ts">
withDefaults(
  defineProps<{
    message?: string
  }>(),
  {
    message: 'Loading...',
  }
)
</script>

<template>
  <div class="flex flex-col items-center justify-center py-12">
    <div class="relative w-12 h-12 mb-4">
      <div
        class="absolute inset-0 border-4 border-gray-200 rounded-full"
      ></div>
      <div
        class="absolute inset-0 border-4 border-transparent border-t-blue-600 rounded-full animate-spin"
      ></div>
    </div>
    <p class="text-gray-600">{{ message }}</p>
  </div>
</template>

<style scoped>
</style>
