<template>
  <form @submit.prevent>
    <p class="todo">TODO [F1112] 댓글 입력란과 작성 버튼을 만들고, 작성한 댓글을 'add' 이벤트로 부모(PostDetailView)에 넘긴다.</p>
  </form>
</template>

<script setup>
// 댓글 작성 폼. 저장은 App 이 하므로 작성한 댓글을 이벤트로 넘긴다.
const emit = defineEmits(['add'])
</script>
