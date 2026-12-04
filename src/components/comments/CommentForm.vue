<template>
  <form class="comment-form" @submit.prevent="onSubmit">
    <input v-model.trim="content" type="text" maxlength="300" placeholder="댓글을 입력하세요" />
    <button type="submit" :disabled="!content">등록</button>
  </form>
</template>

<script setup>
import { ref } from 'vue'

// 댓글 작성 폼. 저장은 App 이 하므로 작성한 댓글을 이벤트로 넘긴다.
const emit = defineEmits(['add'])

const content = ref('')

function onSubmit() {
  if (!content.value) return
  emit('add', content.value)
  content.value = ''
}
</script>

<style scoped>
.comment-form { display: flex; gap: 8px; }
input { flex: 1; padding: 8px; font: inherit; border: 1px solid #ccc; border-radius: 6px; }
button { padding: 8px 16px; border: 0; border-radius: 6px; background: #3b6cf6; color: #fff; cursor: pointer; }
button:disabled { background: #aab; cursor: not-allowed; }
</style>
