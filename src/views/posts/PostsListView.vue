<template>
  <section>
    <h1>게시글</h1>
    <p class="todo">TODO [F1111] 작성된 전체 게시글 목록을 보여 주고, 누르면 게시글 상세(PostDetail)로 이동한다.</p>
    <p class="todo">TODO [F1111] (선택) 항목 분류에 따라 게시글을 필터링한다.</p>
  </section>
</template>

<script setup>
// App 이 내려 주는 게시글
const props = defineProps({ posts: { type: Array, required: true } })
</script>
