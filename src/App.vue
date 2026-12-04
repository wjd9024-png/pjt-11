<template>
  <NavBar />
  <main class="container">
    <LoadingSpinner v-if="status === 'loading'" message="데이터를 불러오는 중..." />
    <p v-else-if="status === 'error'">데이터를 불러오지 못했습니다: {{ error }}</p>
    <!--
      화면(View)에는 필요한 상태를 props 로 내려 주고, 바꾸는 일은 이벤트로 올려 받는다.
      View 는 받은 상태를 직접 고치지 않고 emit 으로 App 에 알린다.
    -->
    <RouterView v-else v-slot="{ Component, route }">
      <component
        :is="Component"
        v-bind="viewProps(route.name)"
        @create-post="createPost"
        @add-comment="addComment"
      />
    </RouterView>
  </main>
</template>

<script setup>
// 앱 전체가 함께 쓰는 상태(항목 데이터, 게시글)를 App 한 곳에서 관리한다.
import { onMounted, ref, shallowRef, watch } from 'vue'
import { RouterView } from 'vue-router'
import axios from 'axios'
import NavBar from '@/components/NavBar.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import { DATA_FILE, inspect, parseJsonlWithStats, preprocess } from '@/utils/preprocess'

// ---------------------------------------------------------------- 항목 데이터
const items = shallowRef([]) // 약 10,000건은 바뀌지 않으므로 깊은 반응형이 필요 없다
const status = ref('idle') // idle | loading | ready | error
const error = ref('')
const report = shallowRef(null) // 결측·이상값·상관 관계 점검 결과 (데이터 점검 화면용)

async function load() {
  status.value = 'loading'
  try {
    // JSONL 은 JSON 배열이 아니므로 문자열 그대로 받아 직접 파싱한다
    const { data } = await axios.get(`${import.meta.env.BASE_URL}data/${DATA_FILE}`, { responseType: 'text' })
    const { rows, ...parseStats } = parseJsonlWithStats(data)
    items.value = preprocess(rows)
    report.value = inspect(rows, items.value, parseStats)
    status.value = 'ready'
  } catch (e) {
    error.value = e.message
    status.value = 'error'
  }
}
onMounted(load)

// ---------------------------------------------------------------- 게시글·댓글
// 백엔드가 없으므로 localStorage 에 저장해 새로고침 후에도 유지한다.
// 게시글 모양: { id, itemId, itemName, itemCategory, title, content, createdAt, comments: [{ id, content, createdAt }] }
const STORAGE_KEY = '11-pjt.posts'
const posts = ref(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]'))
watch(posts, (v) => localStorage.setItem(STORAGE_KEY, JSON.stringify(v)), { deep: true })

function createPost(post) {
  posts.value.push(post)
}

function addComment({ postId, content }) {
  const post = posts.value.find((p) => p.id === postId)
  if (!post) return
  post.comments.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    content,
    createdAt: new Date().toISOString(),
  })
}

// ---------------------------------------------------------------- View 별로 내려 줄 props
// 화면이 선언하지 않은 값은 내려 주지 않는다. (선언하지 않은 props 는 HTML 속성으로 붙는다)
function viewProps(name) {
  if (name === 'Insights') return { items: items.value, report: report.value }
  if (name === 'ItemsList' || name === 'ItemDetail') return { items: items.value }
  if (name === 'PostsList') return { posts: posts.value }
  return { items: items.value, posts: posts.value }
}
</script>
