<template>
  <section>
    <p v-if="!post">게시글을 찾을 수 없습니다. <RouterLink :to="{ name: 'PostsList' }">목록으로</RouterLink></p>
    <template v-else>
      <h1>게시글 상세</h1>
      <p class="todo">TODO [F1112] 게시글의 상세 정보를 보여 준다.</p>
      <p class="todo">
        TODO [F1112] 댓글 목록과 댓글 작성 폼(components/comments/CommentForm.vue)을 둔다.
        CommentForm 이 보낸 댓글은 'add-comment' 이벤트로 App 에 전달한다.
      </p>
    </template>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import CommentForm from '@/components/comments/CommentForm.vue'

// 상태는 props 로 받고, 댓글 작성은 emit 으로 App 에 알린다
const props = defineProps({
  items: { type: Array, required: true },
  posts: { type: Array, required: true },
})
const emit = defineEmits(['add-comment'])
const route = useRoute()

const post = computed(() => {
  // TODO [F1112] props.posts 에서 주소의 :postId 에 해당하는 게시글을 찾아 반환한다.
  return undefined
})
</script>
