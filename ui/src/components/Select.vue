<script setup lang="ts">
import { ref, computed } from 'vue'

const props = withDefaults(
  defineProps<{
    modelValue: string
    options: string[]
    displayOptions?: string[]
    placeholder?: string
    searchable?: boolean
    creatable?: boolean
  }>(),
  {
    placeholder: 'Select an option...',
    searchable: false,
    creatable: false,
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'create': [value: string]
}>()

const isOpen = ref(false)
const searchInput = ref('')

const filteredOptions = computed(() => {
  if (!props.searchable || !searchInput.value) {
    return props.options
  }
  return props.options.filter((option) =>
    option.toLowerCase().includes(searchInput.value.toLowerCase())
  )
})

const showCreateOption = computed(() => {
  return (
    props.creatable &&
    searchInput.value.trim() &&
    !props.options.includes(searchInput.value.trim())
  )
})

const handleSelect = (value: string) => {
  emit('update:modelValue', value)
  isOpen.value = false
  searchInput.value = ''
}

const handleCreate = () => {
  const newValue = searchInput.value.trim()
  if (newValue) {
    emit('create', newValue)
    emit('update:modelValue', newValue)
    isOpen.value = false
    searchInput.value = ''
  }
}

const selectedDisplayValue = computed(() => {
  const idx = props.options.indexOf(props.modelValue)
  return props.displayOptions?.[idx] || props.modelValue || props.placeholder
})
</script>

<template>
  <div v-if="!searchable && !creatable" class="relative">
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
  </div>

  <div v-else class="relative">
    <button
      @click="isOpen = !isOpen"
      class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-left bg-white hover:bg-gray-50 flex justify-between items-center"
    >
      <span :class="{ 'text-gray-500': !modelValue }">
        {{ selectedDisplayValue }}
      </span>
      <span class="text-gray-400">▼</span>
    </button>

    <div
      v-if="isOpen"
      class="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg"
    >
      <div v-if="searchable" class="p-2 border-b border-gray-200">
        <input
          v-model="searchInput"
          type="text"
          :placeholder="`Search ${placeholder.toLowerCase()}...`"
          class="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-blue-500"
          @click.stop
        />
      </div>

      <div class="max-h-48 overflow-y-auto">
        <button
          v-for="(option, idx) in filteredOptions"
          :key="idx"
          @click="handleSelect(option)"
          class="w-full text-left px-3 py-2 hover:bg-blue-50 hover:text-blue-900 flex items-center gap-2"
        >
          <input
            type="radio"
            :name="`select-${idx}`"
            :checked="modelValue === option"
            class="cursor-pointer"
          />
          {{ displayOptions?.[props.options.indexOf(option)] || option || 'N/A' }}
        </button>

        <button
          v-if="showCreateOption"
          @click="handleCreate"
          class="w-full text-left px-3 py-2 hover:bg-green-50 hover:text-green-900 border-t border-gray-200 text-sm font-medium flex items-center gap-2 text-green-700"
        >
          <span class="text-lg">+</span>
          Create "{{ searchInput }}"
        </button>

        <div v-if="filteredOptions.length === 0 && !showCreateOption" class="px-3 py-2 text-gray-500 text-sm">
          No options found
        </div>
      </div>
    </div>

    <div v-if="isOpen" @click="isOpen = false" class="fixed inset-0 z-0" />
  </div>
</template>

<style scoped>
</style>
