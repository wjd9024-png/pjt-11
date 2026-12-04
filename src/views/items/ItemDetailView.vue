<template>
  <section>
    <p v-if="!item">항목을 찾을 수 없습니다. <RouterLink :to="{ name: 'ItemsList' }">목록으로</RouterLink></p>
    <template v-else>
      <h1>항목 상세</h1>
      <p class="todo">TODO [F1108] 항목의 상세 정보를 보여 주고, 이 항목에 대한 게시글 작성 페이지(PostWrite)로 가는 버튼 또는 링크를 둔다.</p>
      <p class="todo">TODO [F1109] (선택) 이 항목이 같은 분류 안에서 차지하는 위치를 차트로 보여 준다.</p>
    </template>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

const props = defineProps({ items: { type: Array, required: true } })
const route = useRoute()

const item = computed(() => {
  // TODO [F1108] props.items 에서 주소의 :itemId 에 해당하는 항목을 찾아 반환한다. (:itemId 는 문자열이다)
  return undefined
})
</script>
