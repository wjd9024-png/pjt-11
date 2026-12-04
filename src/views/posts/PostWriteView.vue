<template>
  <section>
    <p v-if="!item">항목을 찾을 수 없습니다. <RouterLink :to="{ name: 'ItemsList' }">목록으로</RouterLink></p>
    <template v-else>
      <h1>게시글 작성</h1>
      <div class="ref-item">
        <h2>참조 항목</h2>
        <ItemCard :item="item" />
      </div>
      <PostForm @submit="onSubmit" />
    </template>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import ItemCard from '@/components/items/ItemCard.vue'
import PostForm from '@/components/posts/PostForm.vue'

// 상태는 props 로 받고, 게시글 저장은 emit 으로 App 에 알린다
const props = defineProps({
  items: { type: Array, required: true },
  posts: { type: Array, required: true },
})
const emit = defineEmits(['create-post'])
const route = useRoute()
const router = useRouter()

// :itemId 는 문자열이므로 비교할 때 id 도 문자열로 맞춘다
const item = computed(() => props.items.find((it) => String(it.id) === route.params.itemId))

function onSubmit({ title, content }) {
  const post = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    itemId: String(item.value.id),
    // 항목 이름·분류를 함께 저장해 두면 게시글 목록에서 items 없이도 표시·필터링할 수 있다
    // TODO: 필드명(name, category)은 F1101 에서 합의한 item 객체 모양에 맞춘다
    itemName: item.value.name,
    itemCategory: item.value.category,
    title,
    content,
    createdAt: new Date().toISOString(),
    comments: [],
  }
  emit('create-post', post)
  router.push({ name: 'PostDetail', params: { postId: post.id } })
}
</script>

<style scoped>
.ref-item { margin-bottom: 24px; }
.ref-item h2 { font-size: 1rem; color: #666; }
</style>
