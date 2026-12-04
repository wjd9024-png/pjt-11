// ECharts 공통 설정 — 축·툴팁·글꼴 모양을 한 곳에서 정해 모든 ECharts 차트가 같이 쓴다.
import { COLORS } from '@/utils/format'

export const TEXT_STYLE = {
  fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
  color: COLORS.textSecondary,
}

export const TOOLTIP = {
  backgroundColor: '#ffffff',
  borderColor: 'rgba(11,11,11,0.12)',
  borderWidth: 1,
  padding: 10,
  textStyle: { color: COLORS.text, fontSize: 12 },
  extraCssText: 'box-shadow: 0 2px 8px rgba(0,0,0,0.08);',
}

// 축 공통 모양 — 축선은 옅게, 격자는 옅은 실선
//   type: 'value' | 'log' | 'category', name: 축 제목, extra: 덧붙일 옵션
export function axis(type, name = '', extra = {}) {
  return {
    type,
    name,
    nameLocation: 'middle',
    nameGap: type === 'category' ? 28 : 46,
    nameTextStyle: { color: COLORS.textSecondary },
    axisLine: { show: type === 'category', lineStyle: { color: COLORS.axis } },
    axisTick: { show: false },
    axisLabel: { color: COLORS.textSecondary },
    splitLine: { show: type !== 'category', lineStyle: { color: COLORS.grid } },
    ...extra,
  }
}
