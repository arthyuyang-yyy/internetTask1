<script setup>
import { computed, ref } from "vue";
import { RouterLink } from "vue-router";
import { books, loans, returnCopy } from "../data/books.js";
import styles from "./RecordsView.module.css";

const message = ref("");

const records = computed(() =>
  loans.map((loan) => ({
    ...loan,
    book: books.find((book) => book.id === loan.bookId),
  })),
);

function formatTime(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("zh-CN", { hour12: false });
}

function handleReturn(record) {
  const book = books.find((item) => item.id === record.bookId);
  message.value = book && returnCopy(book, record.copyCode)
    ? `《${book.title}》已归还，库存已更新。`
    : "归还操作未完成，请确认这本书仍处于借出状态。";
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
        <RouterLink :class="styles.navActive" :to="{ name: 'records' }">我的借阅</RouterLink>
      </nav>
      <RouterLink :class="styles.backLink" :to="{ name: 'home' }">← 返回图书目录</RouterLink>
    </header>

    <section :class="styles.content">
      <p :class="styles.eyebrow">BORROWING HISTORY</p>
      <h1>我的借阅</h1>
      <p :class="styles.intro">在这里查看借阅状态，也可以登记归还。</p>

      <p v-if="message" :class="styles.message" role="status">{{ message }}</p>

      <div v-if="records.length" :class="styles.recordList">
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
            <p>{{ record.book?.author }} · 馆藏编号 {{ record.copyCode }}</p>
            <dl>
              <div><dt>借阅时间</dt><dd>{{ formatTime(record.borrowedAt) }}</dd></div>
              <div><dt>当前状态</dt><dd>{{ record.returnedAt ? "已归还" : "借阅中" }}</dd></div>
              <div><dt>归还时间</dt><dd>{{ formatTime(record.returnedAt) }}</dd></div>
            </dl>
          </div>
          <button
            v-if="!record.returnedAt && record.book"
            :class="styles.returnButton"
            type="button"
            @click="handleReturn(record)"
          >
            归还图书
          </button>
          <span v-else :class="styles.returnedLabel">已完成</span>
        </article>
      </div>

      <div v-else :class="styles.emptyState">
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
