<template>
  <section>
    <h1>데이터 시각화 대시보드</h1>
    <p class="todo">
      TODO [F1115] 분류·기간·수치 범위 등 필터 입력을 두고, 그 값으로 걸러낸 항목(filtered)을 차트들에 넘긴다.
      필터를 바꾸면 모든 차트가 함께 갱신되어야 한다.
    </p>

    <CategoryCompareChart :items="filtered" />
    <RelationChart :items="filtered" />
    <TrendChart :items="filtered" />
  </section>
</template>

<script setup>
import { computed } from 'vue'
import CategoryCompareChart from '@/components/charts/CategoryCompareChart.vue'
import RelationChart from '@/components/charts/RelationChart.vue'
import TrendChart from '@/components/charts/TrendChart.vue'

// App 이 내려 주는 항목 데이터
const props = defineProps({ items: { type: Array, required: true } })

// 필터를 적용한 항목 — 지금은 필터 없이 전체
const filtered = computed(() => props.items)
</script>

