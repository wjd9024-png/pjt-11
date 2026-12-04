// 데이터셋에 따라 달라지는 화면 설정 (항목·메인 화면에서 사용)
//
// 약속: 전처리(preprocess) 결과의 항목은 다음 표준 키를 가진다.
//   id       : 고유 id
//   name     : 식별 (항목 이름)
//   category : 분류
// 나머지 필드는 원본 이름 그대로 둔다. 데이터셋: 도서 출판(books_publishing)
import { METRICS as DATA_METRICS } from './format'

export const SERVICE_NAME = '북인사이트'
export const SERVICE_DESC = '10,000권의 도서 데이터를 탐색하고, 시각화로 살펴보고, 함께 이야기하는 공간'
export const ITEM_LABEL = '도서'
export const PAGE_SIZE = 24

// 카드와 상세 화면에 보여 줄 주요 지표 — 대시보드와 표기를 맞추기 위해 format.js 의 지표 정의를 그대로 쓴다.
// 비워 두면 숫자 필드를 자동으로 찾아 쓴다.
export const METRICS = DATA_METRICS

// 메인 화면 TOP N 의 기준 지표 key. 비워 두면 첫 번째 지표를 쓴다.
export const RANK_BY = 'sales_volume'

// 상세 화면 '전체 정보' 표의 필드 이름
export const FIELD_LABELS = {
  author: '저자',
  publisher: '출판사',
  publication_year: '출간 연도',
  genre: '원본 장르',
  ...Object.fromEntries(DATA_METRICS.map((m) => [m.key, m.label])),
}

// '전체 정보' 표에서 뺄 키 — 화면에 따로 표시하는 표준 키와 전처리가 붙인 내부용 표시값
export const HIDDEN_KEYS = ['id', 'name', 'category', 'isFutureYear']

export function getMetrics(sample) {
  if (METRICS.length) return METRICS
  if (!sample) return []
  return Object.keys(sample)
    // 연도·날짜 같은 시간 필드는 지표가 아니므로 제외한다
    .filter((k) => !HIDDEN_KEYS.includes(k) && typeof sample[k] === 'number' && !/(year|date)/i.test(k))
    .slice(0, 4)
    .map((key) => ({ key, label: key }))
}

export function getRankMetric(sample) {
  const metrics = getMetrics(sample)
  return metrics.find((m) => m.key === RANK_BY) ?? metrics[0]
}

const nf = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 })

export function formatMetric(value, metric = {}) {
  if (value === null || value === undefined || Number.isNaN(value)) return '-'
  if (typeof value !== 'number') return String(value)
  const text =
    metric.digits !== undefined
      ? value.toLocaleString('ko-KR', { minimumFractionDigits: metric.digits, maximumFractionDigits: metric.digits })
      : nf.format(value)
  return metric.unit ? `${text}${metric.unit}` : text
}
