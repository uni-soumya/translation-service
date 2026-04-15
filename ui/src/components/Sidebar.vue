<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

const navItems = [
  { label: 'Download Template', path: '/download', icon: '📥' },
  { label: 'Import Translations', path: '/import', icon: '📤' },
  { label: 'Manage Mappings', path: '/mappings', icon: '📋' },
]

const isActive = (path: string) => {
  return route.path.startsWith(path)
}
</script>

<template>
  <aside class="w-64 bg-white border-r border-gray-200 flex flex-col">
    <!-- Logo -->
    <div class="p-6 border-b border-gray-200">
      <div class="flex items-center gap-3">
        <div class="text-2xl">🌐</div>
        <div>
          <h2 class="font-bold text-gray-900">Translator</h2>
          <p class="text-xs text-gray-500">Locale Management</p>
        </div>
      </div>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 p-4 space-y-2">
      <router-link
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        :class="{
          'bg-blue-50 text-blue-600 border-l-4 border-blue-600': isActive(item.path),
          'text-gray-700 hover:bg-gray-50': !isActive(item.path),
        }"
        class="block px-4 py-3 rounded font-medium transition-colors"
      >
        <span class="mr-3">{{ item.icon }}</span>{{ item.label }}
      </router-link>
    </nav>

    <!-- Footer -->
    <!-- <div class="p-4 border-t border-gray-200 text-xs text-gray-500">
      <p>Translation Service Backend</p>
      <p class="mt-1">localhost:3001</p>
    </div> -->
  </aside>
</template>

<style scoped>
</style>
