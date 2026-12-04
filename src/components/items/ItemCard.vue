<template>
  <div class="item-card">
    <span class="badge">{{ item.category ?? '미분류' }}</span>
    <h3 class="name">{{ item.name ?? `${ITEM_LABEL} #${item.id}` }}</h3>
    <dl class="metrics">
      <div v-for="m in metrics" :key="m.key">
        <dt>{{ m.label }}</dt>
        <dd>{{ formatMetric(item[m.key], m) }}</dd>
      </div>
    </dl>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { ITEM_LABEL, formatMetric, getMetrics } from '@/utils/itemConfig'

// 항목 하나를 카드로 보여 준다. 목록(ItemsListView)과 게시글 작성(PostWriteView)에서 함께 쓴다.
const props = defineProps({ item: { type: Object, required: true } })

// 카드에는 주요 지표 3개까지만 보여 준다
const metrics = computed(() => getMetrics(props.item).slice(0, 3))
</script>

<style scoped>
.item-card { height: 100%; box-sizing: border-box; padding: 14px; border: 1px solid #e3e3e3; border-radius: 10px; background: #fff; }
.badge { display: inline-block; padding: 2px 8px; border-radius: 999px; background: #eef2ff; color: #3b6cf6; font-size: 0.75rem; }
.name { margin: 8px 0; font-size: 1rem; line-height: 1.4; word-break: keep-all; }
.metrics { display: flex; flex-wrap: wrap; gap: 4px 14px; margin: 0; }
.metrics div { display: flex; gap: 4px; font-size: 0.8rem; }
.metrics dt { color: #888; }
.metrics dd { margin: 0; font-weight: 600; }
</style>
