<template>
  <div>
    <p class="todo">TODO [F1105] 항목 카드에 보여 줄 정보(식별·분류·주요 지표 등)를 정해 표시한다.</p>
  </div>
</template>

<script setup>
// 항목 하나를 카드로 보여 준다. 목록(ItemsListView)과 게시글 작성(PostWriteView)에서 함께 쓴다.
defineProps({ item: { type: Object, required: true } })
</script>
