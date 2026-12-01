<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import { books, getAvailableCount } from "../data/books.js";
import styles from "./BookDetailView.module.css";

const route = useRoute();
const book = computed(() => books.find((item) => item.id === Number(route.params.id)));
const availableCount = computed(() => (book.value ? getAvailableCount(book.value) : 0));
</script>

<template>
  <main v-if="book" :class="styles.pageShell">
    <header :class="styles.header">
      <RouterLink :class="styles.brand" :to="{ name: 'home' }">
        <span :class="styles.brandIcon">书</span>
        <span>班级共享书架</span>
      </RouterLink>
      <RouterLink :class="styles.backLink" :to="{ name: 'home' }">← 返回图书目录</RouterLink>
    </header>

    <nav :class="styles.breadcrumb" aria-label="当前位置">
      <RouterLink :to="{ name: 'home' }">图书目录</RouterLink>
      <span aria-hidden="true">/</span>
      <span>{{ book.title }}</span>
    </nav>

    <section :class="styles.detailLayout">
      <div :class="[styles.bookCover, styles[book.color]]" :aria-label="`《${book.title}》封面展示`">
        <span :class="styles.coverMark">{{ book.mark }}</span>
        <span :class="styles.coverTitle">{{ book.title }}</span>
        <span :class="styles.coverAuthor">{{ book.author }}</span>
        <span :class="styles.coverDecoration" aria-hidden="true">✳</span>
      </div>

      <div :class="styles.bookDetails">
        <p :class="styles.eyebrow">{{ book.category }} · 班级共享书架</p>
        <h1>{{ book.title }}</h1>
        <p :class="styles.author">作者：{{ book.author }}</p>
        <p :class="styles.summary">{{ book.summary }}</p>

        <div :class="styles.availability">
          <span :class="availableCount > 0 ? styles.availableDot : styles.unavailableDot" />
          {{ availableCount > 0 ? `当前可借 ${availableCount} 本` : "当前没有可借副本" }}
        </div>

        <div :class="styles.metadata">
          <div><span>图书分类</span><strong>{{ book.category }}</strong></div>
          <div><span>馆藏副本</span><strong>{{ book.copies.length }} 本</strong></div>
          <div><span>当前可借</span><strong>{{ availableCount }} 本</strong></div>
        </div>
      </div>
    </section>

    <section :class="styles.descriptionSection">
      <div>
        <p :class="styles.eyebrow">ABOUT THIS BOOK</p>
        <h2>关于这本书</h2>
        <p :class="styles.description">{{ book.description }}</p>
      </div>

      <div :class="styles.copies">
        <div :class="styles.copyHeading">
          <h2>馆藏副本</h2>
          <span>{{ book.copies.length }} 本</span>
        </div>
        <ul>
          <li v-for="copy in book.copies" :key="copy.code">
            <div>
              <strong>{{ copy.code }}</strong>
              <span>{{ copy.location }}</span>
            </div>
            <span :class="copy.status === 'available' ? styles.copyAvailable : styles.copyBorrowed">
              {{ copy.status === "available" ? "可借" : "借出中" }}
            </span>
          </li>
        </ul>
        <p :class="styles.demoNote">馆藏信息为当前演示数据，在线登记功能将在后续开发中接入。</p>
      </div>
    </section>

    <footer :class="styles.footer">
      <span>班级共享书架</span>
      <RouterLink :to="{ name: 'home' }">返回首页</RouterLink>
    </footer>
  </main>
</template>
