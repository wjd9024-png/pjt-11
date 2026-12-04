// F1101 · F1102 — 데이터 구조 정의와 전처리
// 데이터셋: dataset/books_publishing (도서 1권 = 1행, 10,000건)
//
// [F1101] 필드 역할
//   식별 : title(도서 제목 → name), author, publisher   (+ 행 순서로 만든 고유 id)
//   분류 : genre → 표기 통일 후 대표 장르 12개(category)
//   시간 : publication_year (출간 연도)
//   지표 : sales_volume(판매량), rating(평점), number_of_reviews(리뷰 수), price_krw(정가)
import { CATEGORIES, METRICS, OTHER_CATEGORY } from './format'
import { iqrSummary, numbers, pearson } from './stats'

export const DATA_FILE = 'books_publishing.jsonl'

// 데이터 기준 연도 — 이보다 뒤의 출간 연도는 아직 오지 않은 해이므로 이상값으로 본다.
export const REFERENCE_YEAR = 2026
const MIN_YEAR = 1900

export const FIELD_ROLES = [
  { role: '식별', fields: ['title', 'author', 'publisher'], note: '행 순서로 고유 id 생성' },
  { role: '분류', fields: ['genre'], note: `표기 통일 → 대표 장르 ${CATEGORIES.length}개` },
  { role: '시간', fields: ['publication_year'], note: '출간 연도' },
  { role: '지표', fields: METRICS.map((m) => m.key), note: '판매량·평점·리뷰 수·정가' },
]

// 지표별로 말이 되는 값의 범위 — 벗어나면 결측(null)으로 바꾼다
const VALID_RANGE = {
  rating: [0, 5],
  price_krw: [1, Infinity],
  sales_volume: [0, Infinity],
  number_of_reviews: [0, Infinity],
}

// ---------------------------------------------------------------- 장르 표기 통일
// 원본 genre 는 110가지 표기('판타지소설'/'판타지 소설', '인문'/'인문학', '소설, 철학', 'IT/사회' …)로 흩어져 있다.
// 쉼표·슬래시로 나눈 첫 장르를 대표로 삼고, 공백을 지운 뒤 아래 표로 12개 분류에 대응시킨다.
const GENRE_MAP = {
  소설: '소설', 고전소설: '소설', 역사소설: '소설', 장르소설: '소설', 세계문학: '소설', 고전: '소설',
  로맨스: '소설', 아동: '소설', 아동문학: '소설', 동화: '소설', 청소년: '소설',
  SF: 'SF·판타지', SF소설: 'SF·판타지', 판타지: 'SF·판타지', 판타지소설: 'SF·판타지',
  미스터리: '미스터리·스릴러', 미스터리소설: '미스터리·스릴러', 스릴러: '미스터리·스릴러', 공포: '미스터리·스릴러',
  에세이: '에세이·시', 시: '에세이·시', 자서전: '에세이·시',
  자기계발: '자기계발', 교육: '자기계발',
  인문: '인문·철학', 인문학: '인문·철학', 철학: '인문·철학', 심리: '인문·철학', 심리학: '인문·철학',
  종교: '인문·철학', 언어학: '인문·철학',
  역사: '역사',
  과학: '과학', 물리학: '과학', 천문학: '과학', 수학: '과학', 생물학: '과학', 통계학: '과학',
  환경: '환경',
  사회: '사회·경제', 사회과학: '사회·경제', 사회학: '사회·경제', 경제: '사회·경제', 경영: '사회·경제',
  정치: '사회·경제', 언론: '사회·경제', 저널리즘: '사회·경제', 재테크: '사회·경제',
  IT: 'IT·기술', 기술: 'IT·기술', 데이터과학: 'IT·기술', 코딩: 'IT·기술',
  예술: '예술·생활', 요리: '예술·생활', 여행: '예술·생활', 스포츠: '예술·생활', 생활: '예술·생활',
  문화: '예술·생활', 반려동물: '예술·생활',
}

export function normalizeGenre(genre) {
  if (!genre) return OTHER_CATEGORY
  const head = genre.split(/[,/]/)[0].replace(/\s+/g, '')
  return GENRE_MAP[head] ?? OTHER_CATEGORY
}

// ---------------------------------------------------------------- 값 정리 함수
// 문자열: 앞뒤·중복 공백 정리, 빈 문자열은 결측(null)
function toText(v) {
  if (v === null || v === undefined) return null
  const s = String(v).replace(/\s+/g, ' ').trim()
  return s === '' ? null : s
}

// 숫자: "15,000원" 같은 문자열도 숫자로, 숫자가 아니면 결측(null)
function toNumber(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null
  if (typeof v !== 'string') return null
  const s = v.replace(/[,\s원부개점]/g, '')
  if (s === '') return null
  const n = Number(s)
  return Number.isFinite(n) ? n : null
}

// ---------------------------------------------------------------- [F1102] 파싱
// 한 줄 = JSON 객체 1개 → 객체 배열. 빈 줄·형식이 깨진 줄은 건너뛰고 개수만 센다.
export function parseJsonlWithStats(text) {
  const rows = []
  let emptyLines = 0
  let badLines = 0
  for (const line of text.split(/\r?\n/)) {
    const t = line.trim()
    if (!t) {
      emptyLines++
      continue
    }
    try {
      const obj = JSON.parse(t)
      if (obj && typeof obj === 'object' && !Array.isArray(obj)) rows.push(obj)
      else badLines++
    } catch {
      badLines++
    }
  }
  return { rows, emptyLines, badLines }
}

export function parseJsonl(text) {
  return parseJsonlWithStats(text).rows
}

// ---------------------------------------------------------------- [F1102] 전처리
// 원본 객체 배열 → 화면에서 쓸 항목 배열
// 항목 표준 키(팀 약속): id, name, category / 나머지는 원본 필드 이름 그대로 둔다.
export function preprocess(rows) {
  const items = []
  rows.forEach((row, index) => {
    const name = toText(row.title)
    if (!name) return // 식별할 수 없는 행(제목 결측)은 버린다

    const item = {
      id: index + 1, // 원본 줄 순서 기준 — 파일이 바뀌지 않는 한 항상 같은 id
      name,
      category: normalizeGenre(toText(row.genre)),
      author: toText(row.author),
      publisher: toText(row.publisher),
      publication_year: null,
      genre: toText(row.genre), // 원본 세부 장르는 상세 화면에서 보여 준다
    }

    // 지표: 숫자로 바꾸고, 범위를 벗어나면 결측 처리
    for (const { key } of METRICS) {
      const n = toNumber(row[key])
      const [min, max] = VALID_RANGE[key]
      item[key] = n !== null && n >= min && n <= max ? n : null
    }

    // 시간: 정수 연도만 인정. 기준 연도 이후(미래)는 값을 남기되 표시해 두고 연도 추이에서 뺀다.
    const year = toNumber(row.publication_year)
    if (year !== null && Number.isInteger(year) && year >= MIN_YEAR) item.publication_year = year
    item.isFutureYear = item.publication_year !== null && item.publication_year > REFERENCE_YEAR

    items.push(item)
  })
  return items
}

// ---------------------------------------------------------------- 데이터 점검 보고서
// 결측치 개수·비율, IQR 기준 이상치, 수치 필드 간 상관 관계를 계산한다. (README·데이터 점검 화면에서 사용)
export function inspect(rows, items, parseStats = {}) {
  const fields = ['title', 'author', 'publisher', 'publication_year', 'genre', ...METRICS.map((m) => m.key)]
  const missing = fields.map((f) => {
    const count = rows.filter((r) => r[f] === null || r[f] === undefined || toText(r[f]) === null).length
    return { field: f, count, ratio: rows.length ? count / rows.length : 0 }
  })

  const rawGenres = new Set(rows.map((r) => toText(r.genre)).filter(Boolean))
  const categoryCounts = Object.fromEntries([...CATEGORIES, OTHER_CATEGORY].map((c) => [c, 0]))
  for (const it of items) categoryCounts[it.category]++

  const numericKeys = ['publication_year', ...METRICS.map((m) => m.key)]
  const iqr = numericKeys.map((key) => ({ key, ...iqrSummary(numbers(items, key)) }))
  const correlation = numericKeys.map((a) => numericKeys.map((b) => pearson(items, a, b)))

  return {
    totalLines: rows.length + (parseStats.badLines ?? 0),
    parsed: rows.length,
    badLines: parseStats.badLines ?? 0,
    used: items.length,
    dropped: rows.length - items.length,
    missing,
    rawGenreCount: rawGenres.size,
    categoryCounts,
    futureYears: items.filter((it) => it.isFutureYear).length,
    referenceYear: REFERENCE_YEAR,
    iqr,
    numericKeys,
    correlation,
  }
}
