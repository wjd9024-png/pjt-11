<template>
  <section class="panel">
    <h2>🔥 인기 게시글</h2>
    <p v-if="!popularPosts.length" class="empty">
      아직 게시글이 없습니다. <RouterLink :to="{ name: 'ItemsList' }">{{ ITEM_LABEL }}을(를) 골라</RouterLink> 첫 글을 남겨 보세요.
    </p>
    <ul v-else>
      <li v-for="post in popularPosts" :key="post.id">
        <RouterLink :to="{ name: 'PostDetail', params: { postId: post.id } }">
          <span class="title">{{ post.title }}</span>
          <span class="meta">{{ post.itemName }} · 💬 {{ post.comments?.length ?? 0 }}</span>
        </RouterLink>
      </li>
    </ul>
    <RouterLink :to="{ name: 'PostsList' }" class="more">전체 게시글 보기 →</RouterLink>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { ITEM_LABEL } from '@/utils/itemConfig'

const props = defineProps({
  posts: { type: Array, required: true },
  limit: { type: Number, default: 5 },
})

// 댓글이 많은 순, 같으면 최신순 (props 를 직접 바꾸지 않도록 복사해서 정렬)
const popularPosts = computed(() =>
  [...props.posts]
    .sort(
      (a, b) =>
        (b.comments?.length ?? 0) - (a.comments?.length ?? 0) || new Date(b.createdAt) - new Date(a.createdAt),
    )
    .slice(0, props.limit),
)
</script>

<style scoped>
.panel { padding: 18px; border: 1px solid #e3e3e3; border-radius: 12px; }
h2 { margin: 0 0 12px; font-size: 1.1rem; }
ul { margin: 0 0 12px; padding: 0; list-style: none; }
li a { display: flex; justify-content: space-between; gap: 12px; padding: 8px 0; border-bottom: 1px solid #f0f0f0; color: inherit; text-decoration: none; }
li a:hover .title { color: #3b6cf6; }
.title { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.meta { flex-shrink: 0; color: #999; font-size: 0.8rem; }
.more { color: #3b6cf6; font-size: 0.9rem; text-decoration: none; }
.empty { color: #888; }
</style>
