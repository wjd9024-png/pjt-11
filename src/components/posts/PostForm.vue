<template>
  <form @submit.prevent>
    <p class="todo">TODO [F1110] 게시글 입력 항목(제목, 내용 등)을 만들고, 입력값을 확인한 뒤 'submit' 이벤트로 부모에게 넘긴다.</p>
  </form>
</template>

<script setup>
// 게시글 입력 폼. 입력값은 부모(PostWriteView)로, 저장은 App 이 한다.
const emit = defineEmits(['submit'])
</script>
