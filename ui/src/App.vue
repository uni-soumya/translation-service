<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useTranslations } from './composables/useTranslations'
import Sidebar from './components/Sidebar.vue'

const router = useRouter()
const route = useRoute()
const { fetchMappings } = useTranslations()

const sidebarOpen = ref(true)

onMounted(() => {
  fetchMappings()
})

const isActive = (path: string) => {
  return route.path.startsWith(path)
}
</script>

<template>
  <div class="flex h-screen bg-gray-100">
    <!-- Sidebar -->
    <Sidebar :open="sidebarOpen" />

    <!-- Main Content -->
    <div class="flex-1 flex flex-col overflow-hidden">
      <!-- Header -->
      <header class="bg-white border-b border-gray-200 px-6 py-4">
        <div class="flex items-center justify-between">
          <h1 class="text-3xl font-bold text-gray-900">Translation Service</h1>
          <div class="text-sm text-gray-500">v1.0.0</div>
        </div>
      </header>

      <!-- Page Content -->
      <main class="flex-1 overflow-auto">
        <div class="p-6">
          <router-view />
        </div>
      </main>
    </div>
  </div>
</template>

<style scoped>
</style>
