<template>
  <nav class="navbar">
    <RouterLink :to="{ name: 'Landing' }" class="brand">{{ SERVICE_NAME }}</RouterLink>
    <div class="menu">
      <RouterLink :to="{ name: 'ItemsList' }" :class="{ active: route.path.startsWith('/items') }">{{ ITEM_LABEL }} 목록</RouterLink>
      <RouterLink :to="{ name: 'Insights' }" :class="{ active: route.path.startsWith('/insights') }">대시보드</RouterLink>
      <RouterLink :to="{ name: 'PostsList' }" :class="{ active: route.path.startsWith('/posts') }">게시글</RouterLink>
    </div>
  </nav>
</template>

<script setup>
// 서비스 이름과 메뉴 이름은 utils/itemConfig.js 에서 데이터셋에 맞게 바꾼다.
import { RouterLink, useRoute } from 'vue-router'
import { ITEM_LABEL, SERVICE_NAME } from '@/utils/itemConfig'

const route = useRoute()
</script>

<style scoped>
.navbar { position: sticky; top: 0; z-index: 10; display: flex; align-items: center; justify-content: space-between; background: #fff; }
.brand { font-weight: 800; font-size: 1.1rem; color: #3b6cf6; text-decoration: none; }
.menu { display: flex; gap: 20px; }
.menu a { color: #444; text-decoration: none; padding-bottom: 2px; border-bottom: 2px solid transparent; }
.menu a:hover, .menu a.active { color: #3b6cf6; border-bottom-color: #3b6cf6; }
</style>
