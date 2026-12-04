<template>
  <section>
    <h1>서비스 이름</h1>
    <p class="todo">TODO [F1103] 서비스를 처음 접하는 사용자가 보게 될 메인 페이지를 구성한다.</p>
    <p class="todo">
      TODO [F1104] (선택) 주요 항목 TOP N, 분류별 항목, 인기 게시글 등 추가 정보를 보여 준다.
      섹션별 컴포넌트는 components/landings/ 에 만든다.
    </p>
  </section>
</template>

<script setup>
// App 이 내려 주는 상태
defineProps({
  items: { type: Array, required: true },
  posts: { type: Array, required: true },
})
</script>
