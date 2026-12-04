<template>
  <section class="quality">
    <header>
      <h2>데이터 구조와 점검 결과</h2>
      <small>전체 데이터 기준 · 필터와 무관</small>
    </header>

    <div class="cols">
      <div>
        <h3>필드 역할</h3>
        <table class="roles">
          <tbody>
            <tr v-for="r in FIELD_ROLES" :key="r.role">
              <th>{{ r.role }}</th>
              <td>{{ r.fields.join(', ') }} <span class="note">— {{ r.note }}</span></td>
            </tr>
          </tbody>
        </table>

        <h3>전처리 요약</h3>
        <ul class="summary">
          <li>전체 {{ fmtNumber(report.totalLines) }}줄 · 파싱 오류 {{ fmtNumber(report.badLines) }}줄 · 사용 {{ fmtNumber(report.used) }}건 (제목 결측 제외 {{ fmtNumber(report.dropped) }}건)</li>
          <li>결측치: {{ missingText }}</li>
          <li>장르 표기 {{ report.rawGenreCount }}종 → 대표 분류 {{ CATEGORIES.length }}개로 통일</li>
          <li>출간 연도가 기준 연도({{ report.referenceYear }}년)보다 뒤인 {{ fmtNumber(report.futureYears) }}건 → 이상값으로 표시, 연도 추이에서 제외</li>
        </ul>

        <h3>IQR 기준 이상치</h3>
        <div class="table-view">
          <table>
            <thead>
              <tr><th>필드</th><th>Q1</th><th>Q3</th><th>상한</th><th>이상치</th></tr>
            </thead>
            <tbody>
              <tr v-for="row in report.iqr" :key="row.key">
                <td>{{ label(row.key) }}</td>
                <td>{{ fmtNumber(round(row.q1)) }}</td>
                <td>{{ fmtNumber(round(row.q3)) }}</td>
                <td>{{ fmtNumber(round(row.upper)) }}</td>
                <td>{{ fmtNumber(row.outliers) }}건</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="note">
          판매량·리뷰 수는 오른쪽 꼬리가 긴 분포라 IQR 밖 값도 실제 베스트셀러입니다. 지우지 않고 남겨 두고, 차트에서는 로그 축을 씁니다.
        </p>
      </div>

      <div>
        <h3>수치 필드 상관 관계 (Pearson r)</h3>
        <CorrelationHeatmap :labels="report.numericKeys.map(label)" :matrix="report.correlation" />
      </div>
    </div>
  </section>
</template>

<script setup>
// F1101 (선택) 데이터 구조 분석 화면 — App 이 전처리 때 계산한 점검 보고서(report)를 보여 준다.
import { computed } from 'vue'
import CorrelationHeatmap from '@/components/charts/CorrelationHeatmap.vue'
import { CATEGORIES, METRIC_MAP, fmtNumber } from '@/utils/format'
import { FIELD_ROLES } from '@/utils/preprocess'

const props = defineProps({ report: { type: Object, required: true } })

const label = (key) => (key === 'publication_year' ? '출간 연도' : (METRIC_MAP[key]?.label ?? key))
const round = (v) => Math.round(v * 10) / 10

const missingText = computed(() => {
  const hit = props.report.missing.filter((m) => m.count > 0)
  if (!hit.length) return '0건 (모든 필드)'
  return hit.map((m) => `${m.field} ${m.count}건(${(m.ratio * 100).toFixed(2)}%)`).join(', ')
})
</script>

<style scoped>
.quality { padding: 18px 20px; border: 1px solid #e7e7e7; border-radius: 12px; background: #fff; }
header { display: flex; justify-content: space-between; align-items: baseline; }
h2 { margin: 0; font-size: 1.05rem; }
header small { color: #666; font-size: 0.75rem; }
h3 { margin: 18px 0 8px; font-size: 0.9rem; }
.cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(420px, 1fr)); gap: 24px; }
.roles { width: 100%; border-collapse: collapse; font-size: 0.8rem; }
.roles th, .roles td { padding: 6px 8px; border-bottom: 1px solid #eee; text-align: left; }
.roles th { width: 48px; color: #666; font-weight: 500; }
.summary { margin: 0; padding-left: 18px; font-size: 0.8rem; line-height: 1.8; }
.note { color: #888; font-size: 0.75rem; }
.table-view table { margin-top: 0; }
</style>
