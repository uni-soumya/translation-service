<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary'
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    loading?: boolean
  }>(),
  {
    variant: 'primary',
    size: 'md',
    disabled: false,
    loading: false,
  }
)
</script>

<template>
  <button
    :disabled="disabled || loading"
    :class="[
      'font-medium rounded transition-colors',
      'focus:outline-none focus:ring-2 focus:ring-offset-2',
      {
        'px-3 py-1.5 text-sm': size === 'sm',
        'px-4 py-2 text-base': size === 'md',
        'px-6 py-3 text-lg': size === 'lg',
        'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500 disabled:bg-blue-300':
          variant === 'primary',
        'bg-gray-200 text-gray-900 hover:bg-gray-300 focus:ring-gray-400 disabled:bg-gray-100':
          variant === 'secondary',
        'opacity-50 cursor-not-allowed': disabled || loading,
      },
    ]"
  >
    <span v-if="loading" class="inline-block mr-2">⟳</span>
    <slot />
  </button>
</template>

<style scoped>
</style>
