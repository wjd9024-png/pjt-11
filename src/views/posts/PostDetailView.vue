<template>
  <section>
    <p v-if="!post">게시글을 찾을 수 없습니다. <RouterLink :to="{ name: 'PostsList' }">목록으로</RouterLink></p>
    <template v-else>
      <RouterLink :to="{ name: 'PostsList' }" class="back">← 게시글 목록</RouterLink>

      <article class="post">
        <header>
          <span class="badge">{{ post.itemCategory ?? '미분류' }}</span>
          <h1>{{ post.title }}</h1>
          <p class="meta">
            <RouterLink :to="{ name: 'ItemDetail', params: { itemId: post.itemId } }">{{ post.itemName ?? '항목 보기' }}</RouterLink>
            · {{ fmtDate(post.createdAt) }}
          </p>
        </header>
        <p class="content">{{ post.content }}</p>
      </article>

      <section class="comments">
        <h2>댓글 {{ post.comments.length }}</h2>
        <ul v-if="post.comments.length">
          <li v-for="c in post.comments" :key="c.id">
            <p>{{ c.content }}</p>
            <span class="meta">{{ fmtDate(c.createdAt) }}</span>
          </li>
        </ul>
        <p v-else class="meta">첫 댓글을 남겨 보세요.</p>
        <CommentForm @add="onAddComment" />
      </section>
    </template>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import CommentForm from '@/components/comments/CommentForm.vue'
import { fmtDate } from '@/utils/format'

// 상태는 props 로 받고, 댓글 작성은 emit 으로 App 에 알린다
const props = defineProps({
  items: { type: Array, required: true },
  posts: { type: Array, required: true },
})
const emit = defineEmits(['add-comment'])
const route = useRoute()

const post = computed(() => props.posts.find((p) => String(p.id) === route.params.postId))

function onAddComment(content) {
  emit('add-comment', { postId: post.value.id, content })
}
</script>

<style scoped>
.back { color: #666; text-decoration: none; font-size: 0.9rem; }
.post { margin: 16px 0 32px; padding-bottom: 24px; border-bottom: 1px solid #ddd; }
.post h1 { margin: 8px 0 4px; }
.badge { padding: 2px 8px; border-radius: 999px; background: #eef2ff; color: #3b6cf6; font-size: 0.8rem; }
.meta { color: #888; font-size: 0.85rem; }
.content { white-space: pre-wrap; line-height: 1.7; }
.comments h2 { font-size: 1.1rem; }
.comments ul { list-style: none; padding: 0; }
.comments li { padding: 8px 0; border-bottom: 1px solid #eee; }
.comments li p { margin: 0 0 4px; }
</style>
