<template>
  <nav class="navbar">
    <RouterLink :to="{ name: 'Landing' }">서비스 이름</RouterLink>
    <RouterLink :to="{ name: 'ItemsList' }">항목 목록</RouterLink>
    <RouterLink :to="{ name: 'Insights' }">대시보드</RouterLink>
    <RouterLink :to="{ name: 'PostsList' }">게시글</RouterLink>
  </nav>
</template>

<script setup>
// 서비스 이름과 메뉴 이름은 고른 데이터셋에 맞게 바꾼다.
import { RouterLink } from 'vue-router'
</script>
