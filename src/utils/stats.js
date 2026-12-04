// 집계·통계 공통 함수 — 전처리 점검(F1102)과 모든 차트(F1109, F1113~F1115)가 함께 쓴다.
// 약 10,000건을 그대로 그리지 않고, 이 함수들로 먼저 집계한 뒤 차트에 넘긴다. (NF1104)

const isNum = (v) => typeof v === 'number' && Number.isFinite(v)

// 숫자만 골라낸 배열
export function numbers(items, key) {
  const out = []
  for (const it of items) if (isNum(it[key])) out.push(it[key])
  return out
}

export function mean(values) {
  if (!values.length) return null
  let sum = 0
  for (const v of values) sum += v
  return sum / values.length
}

// 정렬된 배열의 p 분위수 (선형 보간, 0 <= p <= 1)
export function quantile(sorted, p) {
  if (!sorted.length) return null
  const pos = (sorted.length - 1) * p
  const lo = Math.floor(pos)
  const hi = Math.ceil(pos)
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo)
}

// IQR 기준 이상치 범위와 개수 — Q1 - 1.5·IQR 미만, Q3 + 1.5·IQR 초과
export function iqrSummary(values) {
  const sorted = [...values].sort((a, b) => a - b)
  const q1 = quantile(sorted, 0.25)
  const q3 = quantile(sorted, 0.75)
  const iqr = q3 - q1
  const lower = q1 - 1.5 * iqr
  const upper = q3 + 1.5 * iqr
  const outliers = sorted.filter((v) => v < lower || v > upper).length
  return { q1, median: quantile(sorted, 0.5), q3, lower, upper, outliers, min: sorted[0], max: sorted.at(-1) }
}

// 피어슨 상관계수 r — 두 필드가 모두 숫자인 항목만 쓴다.
// tx, ty 로 축마다 로그 변환 등을 할 수 있다. (차트가 로그 축이면 같은 변환으로 계산해야 그림과 맞는다)
const identity = (v) => v
export function pearson(items, xKey, yKey, { tx = identity, ty = identity } = {}) {
  let n = 0, sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0
  for (const it of items) {
    if (!isNum(it[xKey]) || !isNum(it[yKey])) continue
    const x = tx(it[xKey])
    const y = ty(it[yKey])
    n++; sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y
  }
  if (n < 3) return null
  const cov = sxy - (sx * sy) / n
  const vx = sxx - (sx * sx) / n
  const vy = syy - (sy * sy) / n
  return vx > 0 && vy > 0 ? cov / Math.sqrt(vx * vy) : null
}

// key 값별로 묶기 → Map(그룹값 → 항목 배열)
export function groupBy(items, key) {
  const map = new Map()
  for (const it of items) {
    const g = it[key]
    if (!map.has(g)) map.set(g, [])
    map.get(g).push(it)
  }
  return map
}

// 그룹별 항목 수와 지표 평균 — [{ group, count, avg: { metricKey: 평균 } }]
export function summarizeBy(items, groupKey, metricKeys) {
  return [...groupBy(items, groupKey)].map(([group, rows]) => ({
    group,
    count: rows.length,
    avg: Object.fromEntries(metricKeys.map((k) => [k, mean(numbers(rows, k))])),
  }))
}

// value 가 values 안에서 몇 % 지점인지 (0~100, 같은 값은 절반만 센다)
export function percentileRank(values, value) {
  if (!values.length || !isNum(value)) return null
  let below = 0, equal = 0
  for (const v of values) {
    if (v < value) below++
    else if (v === value) equal++
  }
  return ((below + equal / 2) / values.length) * 100
}
