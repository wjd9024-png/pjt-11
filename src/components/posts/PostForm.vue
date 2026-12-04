<template>
  <form class="post-form" @submit.prevent="onSubmit">
    <label>
      제목
      <input v-model.trim="title" type="text" maxlength="100" placeholder="제목을 입력하세요" />
    </label>
    <label>
      내용
      <textarea v-model.trim="content" rows="10" placeholder="이 항목에 대한 생각을 자유롭게 남겨 주세요"></textarea>
    </label>
    <p v-if="error" class="error">{{ error }}</p>
    <button type="submit">작성 완료</button>
  </form>
</template>

<script setup>
import { ref } from 'vue'

// 게시글 입력 폼. 입력값은 부모(PostWriteView)로, 저장은 App 이 한다.
const emit = defineEmits(['submit'])

const title = ref('')
const content = ref('')
const error = ref('')

function onSubmit() {
  if (!title.value) {
    error.value = '제목을 입력해 주세요.'
    return
  }
  if (content.value.length < 5) {
    error.value = '내용을 5자 이상 입력해 주세요.'
    return
  }
  error.value = ''
  emit('submit', { title: title.value, content: content.value })
}
</script>

<style scoped>
.post-form { display: flex; flex-direction: column; gap: 12px; }
label { display: flex; flex-direction: column; gap: 4px; font-weight: 600; }
input, textarea { padding: 8px; font: inherit; font-weight: 400; border: 1px solid #ccc; border-radius: 6px; }
.error { color: #d33; margin: 0; }
button { align-self: flex-end; padding: 8px 20px; border: 0; border-radius: 6px; background: #3b6cf6; color: #fff; cursor: pointer; }
</style>
