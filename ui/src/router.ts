import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

import DownloadTemplate from './pages/DownloadTemplate.vue'
import ImportTranslations from './pages/ImportTranslations.vue'
import ManageMappings from './pages/ManageMappings.vue'
import JobStatus from './pages/JobStatus.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/download',
  },
  {
    path: '/download',
    name: 'DownloadTemplate',
    component: DownloadTemplate,
  },
  {
    path: '/import',
    name: 'ImportTranslations',
    component: ImportTranslations,
  },
  {
    path: '/mappings',
    name: 'ManageMappings',
    component: ManageMappings,
  },
  {
    path: '/status/:jobId',
    name: 'JobStatus',
    component: JobStatus,
  },
]

export const router = createRouter({
  history: createWebHistory(),
  routes,
})
