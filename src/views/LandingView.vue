<template>
  <section>
    <header class="hero">
      <h1>{{ SERVICE_NAME }}</h1>
      <p>{{ SERVICE_DESC }}</p>
      <ul class="stats">
        <li><strong>{{ fmtNumber(items.length) }}</strong><span>{{ ITEM_LABEL }}</span></li>
        <li><strong>{{ fmtNumber(categoryCount) }}</strong><span>분류</span></li>
        <li><strong>{{ fmtNumber(posts.length) }}</strong><span>게시글</span></li>
      </ul>
    </header>

    <ul class="shortcuts">
      <li>
        <RouterLink :to="{ name: 'ItemsList' }">
          <span class="icon">🔎</span>
          <strong>{{ ITEM_LABEL }} 탐색</strong>
          <span>분류와 검색으로 원하는 {{ ITEM_LABEL }}을(를) 찾아보세요</span>
        </RouterLink>
      </li>
      <li>
        <RouterLink :to="{ name: 'Insights' }">
          <span class="icon">📊</span>
          <strong>데이터 대시보드</strong>
          <span>분류별 비교와 지표 간 관계를 차트로 확인하세요</span>
        </RouterLink>
      </li>
      <li>
        <RouterLink :to="{ name: 'PostsList' }">
          <span class="icon">💬</span>
          <strong>커뮤니티</strong>
          <span>{{ ITEM_LABEL }}에 대한 생각을 나누고 댓글을 남겨 보세요</span>
        </RouterLink>
      </li>
    </ul>

    <div class="sections">
      <TopItems :items="items" />
      <PopularPosts :posts="posts" />
    </div>
    <CategorySection :items="items" />
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import CategorySection from '@/components/landings/CategorySection.vue'
import PopularPosts from '@/components/landings/PopularPosts.vue'
import TopItems from '@/components/landings/TopItems.vue'
import { fmtNumber } from '@/utils/format'
import { ITEM_LABEL, SERVICE_DESC, SERVICE_NAME } from '@/utils/itemConfig'

// App 이 내려 주는 상태
const props = defineProps({
  items: { type: Array, required: true },
  posts: { type: Array, required: true },
})

const categoryCount = computed(() => new Set(props.items.map((it) => it.category).filter(Boolean)).size)
</script>

<style scoped>
.hero { padding: 48px 24px; margin-bottom: 24px; border-radius: 16px; background: linear-gradient(135deg, #3b6cf6, #6a8cff); color: #fff; text-align: center; }
.hero h1 { margin: 0 0 8px; font-size: 2.2rem; }
.hero p { margin: 0; opacity: 0.9; }
.stats { display: flex; justify-content: center; gap: 40px; margin: 28px 0 0; padding: 0; list-style: none; }
.stats li { display: flex; flex-direction: column; align-items: center; }
.stats strong { font-size: 1.6rem; }
.stats span { font-size: 0.85rem; opacity: 0.85; }
.shortcuts { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; padding: 0; list-style: none; }
.shortcuts a { display: flex; flex-direction: column; gap: 6px; height: 100%; box-sizing: border-box; padding: 18px; border: 1px solid #e3e3e3; border-radius: 12px; color: inherit; text-decoration: none; }
.shortcuts a:hover { border-color: #3b6cf6; box-shadow: 0 2px 8px rgba(59, 108, 246, 0.15); }
.shortcuts .icon { font-size: 1.6rem; }
.shortcuts span:last-child { color: #777; font-size: 0.9rem; }
.sections { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px; margin: 24px 0 16px; }
</style>
