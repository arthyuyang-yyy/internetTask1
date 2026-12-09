<script setup>
import { computed, onMounted, ref } from "vue";
import { RouterLink } from "vue-router";
import { getBooks } from "../api/books.js";
import { getBorrowings, returnBook } from "../api/borrowings.js";
import styles from "./RecordsView.module.css";
import { currentUser } from "../api/auth.js";

const message = ref("");
const loading = ref(true);
const loadError = ref("");
const busyRecordId = ref("");
const books = ref([]);
const loans = ref([]);

onMounted(async () => {
  try {
    [books.value, loans.value] = await Promise.all([getBooks(), getBorrowings()]);
  } catch (error) {
    loadError.value = error.message || "借阅记录加载失败，请稍后重试。";
  } finally {
    loading.value = false;
  }
});

const records = computed(() =>
  loans.value.map((loan) => ({
    ...loan,
    book: books.value.find((book) => book.id === loan.bookId) || {
      title: loan.bookTitle || "图书资料不存在",
      author: loan.bookAuthor || "",
      color: "sand",
      mark: "CLASS LIBRARY",
    },
  })),
);

function formatTime(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("zh-CN", { hour12: false });
}

async function handleReturn(record) {
  if (busyRecordId.value) return;
  busyRecordId.value = record.id;
  try {
    await returnBook(record.id);
    [books.value, loans.value] = await Promise.all([getBooks(), getBorrowings()]);
    message.value = `《${record.book?.title || "图书"}》已归还，库存已更新。`;
  } catch (error) {
    message.value = error.message || "归还操作未完成，请稍后重试。";
  } finally {
    busyRecordId.value = "";
  }
}
</script>

<template>
  <main :class="styles.pageShell">
    <header :class="styles.header">
      <RouterLink :class="styles.brand" :to="{ name: 'home' }">
        <span :class="styles.brandIcon">书</span>
        <span>班级共享书架</span>
      </RouterLink>
      <nav :class="styles.nav" aria-label="主导航">
        <RouterLink :to="{ name: 'home' }">图书目录</RouterLink>
        <RouterLink :class="styles.navActive" :to="{ name: 'records' }">{{ currentUser?.role === 'ADMIN' ? "全体借阅" : "我的借阅" }}</RouterLink>
        <RouterLink v-if="currentUser?.role === 'ADMIN'" :to="{ name: 'manage-books' }">图书管理</RouterLink>
      </nav>
      <RouterLink :class="styles.backLink" :to="{ name: 'home' }">← 返回图书目录</RouterLink>
    </header>

    <section :class="styles.content">
      <p :class="styles.eyebrow">BORROWING HISTORY</p>
      <h1>{{ currentUser?.role === 'ADMIN' ? "全体借阅记录" : "我的借阅" }}</h1>
      <p :class="styles.intro">{{ currentUser?.role === 'ADMIN' ? "查看所有学生的借阅和归还情况。" : `学号 ${currentUser?.studentId} 的借阅记录；可以在这里登记归还。` }}</p>

      <p v-if="message" :class="styles.message" role="status">{{ message }}</p>

      <p v-if="loading" role="status">正在加载借阅记录…</p>
      <p v-else-if="loadError" role="alert">{{ loadError }}</p>

      <div v-else-if="records.length" :class="styles.recordList">
        <article v-for="record in records" :key="record.id" :class="styles.recordCard">
          <div
            v-if="record.book"
            :class="[styles.bookCover, styles[record.book.color]]"
            aria-hidden="true"
          >
            <span>{{ record.book.mark }}</span>
            <strong>{{ record.book.title }}</strong>
          </div>
          <div :class="styles.recordInfo">
            <h2>{{ record.book?.title || "图书资料不存在" }}</h2>
            <p>
              <template v-if="currentUser?.role === 'ADMIN'">学号 {{ record.studentId }} · </template>
              {{ record.book?.author }} · 馆藏编号 {{ record.copyCode }}
            </p>
            <dl>
              <div><dt>借阅时间</dt><dd>{{ formatTime(record.borrowedAt) }}</dd></div>
              <div><dt>当前状态</dt><dd>{{ record.returnedAt ? "已归还" : "借阅中" }}</dd></div>
              <div><dt>归还时间</dt><dd>{{ formatTime(record.returnedAt) }}</dd></div>
            </dl>
          </div>
          <button
            v-if="!record.returnedAt && record.book && (currentUser?.role !== 'ADMIN' || record.studentId === currentUser?.studentId)"
            :class="styles.returnButton"
            type="button"
            :disabled="Boolean(busyRecordId)"
            @click="handleReturn(record)"
          >
            {{ busyRecordId === record.id ? "正在处理…" : "归还图书" }}
          </button>
          <span v-else :class="styles.returnedLabel">{{ record.returnedAt ? "已完成" : "借阅中" }}</span>
        </article>
      </div>

      <div v-else-if="!loading && !loadError" :class="styles.emptyState">
        <span aria-hidden="true">书</span>
        <h2>还没有借阅记录</h2>
        <p>去图书目录看看有没有感兴趣的书吧。</p>
        <RouterLink :class="styles.browseButton" :to="{ name: 'home' }">浏览图书</RouterLink>
      </div>
    </section>

    <footer :class="styles.footer">
      <span>班级共享书架</span>
      <RouterLink :to="{ name: 'home' }">返回首页</RouterLink>
    </footer>
  </main>
</template>
