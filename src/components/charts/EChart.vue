<template>
  <div ref="el" :style="{ width: '100%', height }"></div>
</template>

<script setup>
// ECharts 공통 래퍼 — option 을 받아 차트를 그리고, option 이 바뀌면 다시 그린다.
// 사용: <EChart :option="option" height="360px" @chart-click="onClick" />
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import * as echarts from 'echarts'
import { TEXT_STYLE } from './echartsTheme'

const props = defineProps({
  option: { type: Object, required: true },
  height: { type: String, default: '360px' },
})
const emit = defineEmits(['chart-click'])

const el = ref(null)
const chart = shallowRef(null)
let observer

// 모든 차트에 공통 글꼴을 입힌다 (option 에 textStyle 이 있으면 그것이 우선)
const withDefaults = (option) => ({ textStyle: TEXT_STYLE, animationDuration: 300, ...option })

onMounted(() => {
  chart.value = echarts.init(el.value)
  chart.value.setOption(withDefaults(props.option))
  chart.value.on('click', (params) => emit('chart-click', params))
  // 화면 크기가 바뀌면 차트 크기도 맞춘다
  observer = new ResizeObserver(() => chart.value?.resize())
  observer.observe(el.value)
})

watch(
  () => props.option,
  (option) => chart.value?.setOption(withDefaults(option), { notMerge: true }),
)

onBeforeUnmount(() => {
  observer?.disconnect()
  chart.value?.dispose()
})

// 부모 컴포넌트에서 ECharts 인스턴스에 접근할 수 있게 한다 (예: getDataURL)
defineExpose({ chart })
</script>
