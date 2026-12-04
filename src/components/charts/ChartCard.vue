<template>
  <section class="chart-card">
    <header class="chart-head">
      <h2>{{ title }} <small v-if="lib">{{ lib }}</small></h2>
      <slot name="actions" />
    </header>
    <div v-if="$slots.controls" class="chart-controls"><slot name="controls" /></div>
    <p v-if="caption" class="chart-caption">{{ caption }}</p>
    <slot />
    <slot name="footer" />
  </section>
</template>

<script setup>
// 차트 공통 틀 — 제목, 사용 라이브러리, 토글(controls), 설명(caption), 본문, 하단(footer)
defineProps({
  title: { type: String, required: true },
  lib: { type: String, default: '' }, // 예) 'Chart.js · 막대'
  caption: { type: String, default: '' },
})
</script>

<style scoped>
.chart-card { padding: 18px 20px; border: 1px solid #e7e7e7; border-radius: 12px; background: #fff; min-width: 0; }
.chart-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.chart-head h2 { margin: 0; font-size: 1.05rem; color: #191919; }
.chart-head small { margin-left: 6px; font-size: 0.75rem; font-weight: 400; color: #666; }
.chart-controls { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.chart-caption { margin: 10px 0 0; font-size: 0.8rem; color: #666; }
</style>
