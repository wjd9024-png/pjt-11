<template>
  <section>
    <p v-if="!item">항목을 찾을 수 없습니다. <RouterLink :to="{ name: 'ItemsList' }">목록으로</RouterLink></p>
    <template v-else>
      <h1>게시글 작성</h1>
      <p class="todo">TODO [F1110] 참조할 항목의 정보를 카드 형태(components/items/ItemCard.vue)로 보여 준다.</p>
      <p class="todo">
        TODO [F1110] 게시글 입력 폼(components/posts/PostForm.vue)을 두고, 작성한 게시글을
        'create-post' 이벤트로 App 에 전달해 저장한다.
      </p>
    </template>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import ItemCard from '@/components/items/ItemCard.vue'
import PostForm from '@/components/posts/PostForm.vue'

// 상태는 props 로 받고, 게시글 저장은 emit 으로 App 에 알린다
const props = defineProps({
  items: { type: Array, required: true },
  posts: { type: Array, required: true },
})
const emit = defineEmits(['create-post'])
const route = useRoute()

const item = computed(() => {
  // TODO [F1110] props.items 에서 주소의 :itemId 에 해당하는 항목을 찾아 반환한다. (F1108 과 같은 방법)
  return undefined
})
</script>
