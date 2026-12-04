// Chart.js 공통 설정 — 모든 차트 종류를 등록하고, 글꼴·색상·옵션 기본값을 한 곳에서 정한다.
// 차트 컴포넌트에서 이 파일을 import 한 뒤 vue-chartjs 의 <Bar>, <Line> 등을 쓴다.
import { Chart, registerables } from 'chart.js'
import { COLORS } from '@/utils/format'

Chart.register(...registerables)
Chart.defaults.font.family = 'system-ui, -apple-system, "Segoe UI", sans-serif'
Chart.defaults.font.size = 12
Chart.defaults.color = COLORS.textSecondary // 축 눈금·범례 글자는 보조 글자색
Chart.defaults.borderColor = COLORS.grid // 격자선은 옅은 실선
Chart.defaults.maintainAspectRatio = false // 높이는 감싸는 div 가 정한다

// 막대 데이터셋 공통 모양 — 얇은 막대, 값 쪽 끝만 둥글게
export function barDataset(label, data, color = COLORS.primary) {
  return {
    label,
    data,
    backgroundColor: color,
    hoverBackgroundColor: color,
    borderRadius: 4,
    borderSkipped: 'start',
    maxBarThickness: 36,
    categoryPercentage: 0.8,
    barPercentage: 0.9,
  }
}

// 공통 옵션 — 값 축(valueAxis)은 0부터, 격자는 값 축에만
//   indexAxis: 'x'(세로 막대) | 'y'(가로 막대)
//   formatValue: 축 눈금과 툴팁에 쓸 값 포맷 함수
export function baseOptions({ indexAxis = 'x', formatValue = (v) => v, valueTitle = '', valueMax, onClick } = {}) {
  const valueAxis = indexAxis === 'x' ? 'y' : 'x'
  const categoryAxis = indexAxis
  return {
    indexAxis,
    responsive: true,
    animation: { duration: 300 },
    interaction: { mode: 'nearest', intersect: false, axis: categoryAxis },
    onClick,
    onHover: onClick
      ? (event, elements) => {
          event.native.target.style.cursor = elements.length ? 'pointer' : 'default'
        }
      : undefined,
    plugins: {
      legend: { display: false }, // 단일 시리즈는 범례 대신 제목이 이름을 말한다
      tooltip: {
        backgroundColor: '#ffffff',
        titleColor: COLORS.text,
        bodyColor: COLORS.text,
        borderColor: 'rgba(11,11,11,0.12)',
        borderWidth: 1,
        padding: 10,
        displayColors: false,
        callbacks: { label: (ctx) => `${ctx.dataset.label}: ${formatValue(ctx.parsed[valueAxis])}` },
      },
    },
    scales: {
      [valueAxis]: {
        beginAtZero: true,
        max: valueMax,
        title: { display: Boolean(valueTitle), text: valueTitle },
        ticks: { callback: (v) => formatValue(v) },
        border: { display: false },
      },
      [categoryAxis]: {
        grid: { display: false },
        border: { color: COLORS.axis },
      },
    },
  }
}
