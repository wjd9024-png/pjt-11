<template>
  <section>
    <h1>게시글</h1>

    <div class="toolbar">
      <label>
        분류
        <select v-model="selectedCategory">
          <option value="">전체</option>
          <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
        </select>
      </label>
      <span class="count">{{ filteredPosts.length }}개</span>
    </div>

    <p v-if="posts.length === 0" class="empty">
      아직 작성된 게시글이 없습니다. 항목 상세 페이지에서 첫 게시글을 남겨 보세요.
    </p>
    <p v-else-if="filteredPosts.length === 0" class="empty">이 분류의 게시글이 없습니다.</p>

    <ul v-else class="post-list">
      <li v-for="post in filteredPosts" :key="post.id">
        <RouterLink :to="{ name: 'PostDetail', params: { postId: post.id } }" class="post-row">
          <span class="badge">{{ post.itemCategory ?? '미분류' }}</span>
          <div class="body">
            <strong class="title">{{ post.title }}</strong>
            <span class="meta">{{ post.itemName }} · {{ fmtDate(post.createdAt) }}</span>
          </div>
          <span class="comments">💬 {{ post.comments?.length ?? 0 }}</span>
        </RouterLink>
      </li>
    </ul>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { fmtDate } from '@/utils/format'

// App 이 내려 주는 게시글
const props = defineProps({ posts: { type: Array, required: true } })

const selectedCategory = ref('')

// 게시글에 저장된 항목 분류로 필터 목록을 만든다
const categories = computed(() =>
  [...new Set(props.posts.map((p) => p.itemCategory).filter(Boolean))].sort(),
)

// 최신 글이 위로 오도록 정렬한 뒤 분류로 거른다 (props 를 직접 바꾸지 않도록 복사해서 정렬)
const filteredPosts = computed(() =>
  [...props.posts]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .filter((p) => !selectedCategory.value || p.itemCategory === selectedCategory.value),
)
</script>

<style scoped>
.toolbar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.toolbar select { margin-left: 8px; padding: 4px 8px; }
.count, .empty { color: #666; }
.post-list { list-style: none; padding: 0; margin: 0; border-top: 1px solid #ddd; }
.post-row { display: flex; align-items: center; gap: 12px; padding: 12px 8px; border-bottom: 1px solid #ddd; color: inherit; text-decoration: none; }
.post-row:hover { background: #f6f8ff; }
.badge { flex-shrink: 0; padding: 2px 8px; border-radius: 999px; background: #eef2ff; color: #3b6cf6; font-size: 0.8rem; }
.body { flex: 1; display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.meta, .comments { color: #888; font-size: 0.85rem; }
</style>
