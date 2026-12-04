// 여러 화면과 차트에서 함께 쓰는 포맷과 공통 설정 — 지표 정의, 분류 순서, 차트 색상
// 데이터셋: 도서 출판(books_publishing)

const nf = new Intl.NumberFormat('ko-KR')
export const fmtNumber = (n) => (n === null || n === undefined || Number.isNaN(n) ? '-' : nf.format(n))
export const fmtDate = (iso) => new Date(iso).toLocaleString('ko-KR')

// 큰 수를 '만·억' 단위로 짧게 — 차트 축과 KPI 카드에서 쓴다
export function fmtCompact(n) {
  if (n === null || n === undefined || Number.isNaN(n)) return '-'
  const abs = Math.abs(n)
  if (abs >= 1e8) return `${+(n / 1e8).toFixed(1)}억`
  if (abs >= 1e4) return `${+(n / 1e4).toFixed(1)}만`
  return nf.format(Math.round(n * 10) / 10)
}

// ---------------------------------------------------------------- 지표(수치) 필드
// key: 전처리 결과의 필드 이름, log: 오른쪽 꼬리가 긴 분포라 차트에서 로그 축을 쓰는지
export const METRICS = [
  { key: 'sales_volume', label: '판매량', unit: '부', digits: 0, log: true },
  { key: 'rating', label: '평점', unit: '점', digits: 1, log: false },
  { key: 'number_of_reviews', label: '리뷰 수', unit: '개', digits: 0, log: true },
  { key: 'price_krw', label: '정가', unit: '원', digits: 0, log: false },
]
export const METRIC_MAP = Object.fromEntries(METRICS.map((m) => [m.key, m]))

// 지표 값 하나를 단위와 함께 표시 (예: 1,121,508부, 4.1점)
export function fmtMetric(value, key, digits) {
  if (value === null || value === undefined || Number.isNaN(value)) return '-'
  const m = METRIC_MAP[key] ?? {}
  const d = digits ?? m.digits ?? 0
  const text = value.toLocaleString('ko-KR', { minimumFractionDigits: d, maximumFractionDigits: d })
  return `${text}${m.unit ?? ''}`
}

// ---------------------------------------------------------------- 분류(장르)
// 원본 장르 표기 110종을 전처리에서 아래 12개 대표 분류로 묶는다. (utils/preprocess.js 의 GENRE_MAP)
// 배열 순서 = 화면에 보여 주는 기본 순서
export const CATEGORIES = [
  '소설', 'SF·판타지', '미스터리·스릴러', '에세이·시', '자기계발', '인문·철학',
  '역사', '과학', '환경', '사회·경제', 'IT·기술', '예술·생활',
]
export const OTHER_CATEGORY = '기타'

// ---------------------------------------------------------------- 차트 색상
// 색각 이상 검증을 통과한 범주형 팔레트(고정 순서). 분류가 12개라 분류마다 색을 칠하지 않고,
// 단일 시리즈는 PRIMARY 한 색, 강조할 때는 PRIMARY + 나머지 MUTED 로 표현한다.
export const COLORS = {
  primary: '#257de0', // 기본 시리즈 (slot 1, blue)
  accent: '#f47230', // 두 번째 시리즈·비교 기준 (slot 2, orange)
  muted: '#c2c2c2', // 강조하지 않은 나머지
  text: '#191919',
  textSecondary: '#666666',
  grid: '#e7e7e7',
  axis: '#c2c2c2',
  surface: '#ffffff',
  // 상관계수 히트맵 같은 발산형(-1 ~ +1) 색: 파랑 ↔ 회색 ↔ 빨강
  diverging: ['#1757ac', '#84b9f3', '#efefef', '#f39a9a', '#ec4647'],
}
