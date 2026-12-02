<script setup>
import { computed, ref } from "vue";
import { books, getAvailableCount } from "../data/books.js";
import BookCard from "../components/BookCard.vue";
import CatalogFilters from "../components/CatalogFilters.vue";
import styles from "./HomeView.module.css";

// 分类选项与当前演示书目保持一致。
const categories = ["全部", "社科", "文学", "心理", "计算机"];
const query = ref("");
const category = ref("全部");
const status = ref("all");

const bookTotal = computed(() => books.length);
const copyTotal = computed(() => books.reduce((total, book) => total + book.copies.length, 0));
const availableTotal = computed(() =>
  books.reduce((total, book) => total + getAvailableCount(book), 0),
);
const borrowedTotal = computed(() => copyTotal.value - availableTotal.value);

const visibleBooks = computed(() => {
  const normalizedQuery = query.value.trim().toLowerCase();

  return books.filter((book) => {
    const matchesCategory = category.value === "全部" || book.category === category.value;
    const matchesQuery =
      !normalizedQuery ||
      `${book.title} ${book.author} ${book.category}`
        .toLowerCase()
        .includes(normalizedQuery);
    const matchesStatus =
      status.value === "all" ||
      (status.value === "available" && getAvailableCount(book) > 0) ||
      (status.value === "borrowed" && getAvailableCount(book) === 0);

    return matchesCategory && matchesQuery && matchesStatus;
  });
});
</script>

<template>
  <main :class="styles.siteShell">
    <header :class="styles.header">
      <a :class="styles.brand" href="#top" aria-label="班级共享书架首页">
        <span :class="styles.brandIcon">书</span>
        <span>班级共享书架</span>
      </a>

      <nav :class="styles.nav" aria-label="主导航">
        <a :class="styles.navActive" href="#catalog">图书目录</a>
        <a href="#about">关于书架</a>
      </nav>

      <a :class="styles.readerLink" href="#catalog">读者入口 <span>↗</span></a>
    </header>

    <section :class="styles.hero" id="top">
      <div :class="styles.heroCopy">
        <p :class="styles.eyebrow"><span /> 班级里的小小图书馆</p>
        <h1>把喜欢的书，<br />分享给下一位读者。</h1>
        <p :class="styles.heroText">
          浏览同学们分享的书，找到感兴趣的内容，也能查看每本书的馆藏和借还记录。
        </p>
        <a :class="styles.heroButton" href="#catalog">开始浏览 <span>↓</span></a>
      </div>
      <div :class="styles.heroArt" aria-hidden="true">
        <div :class="styles.sun" />
        <div :class="[styles.plant, styles.plantOne]">✦</div>
        <div :class="[styles.plant, styles.plantTwo]">✦</div>
        <div :class="[styles.artBook, styles.artBookOne]"><span>THE<br />LITTLE<br />PRINCE</span></div>
        <div :class="[styles.artBook, styles.artBookTwo]"><span>日常<br />与远方</span></div>
        <div :class="[styles.artBook, styles.artBookThree]"><span>思考<br />笔记</span></div>
        <div :class="styles.shelf" />
        <div :class="styles.heroNote">读一本书<br />开启一段新的旅程</div>
      </div>
    </section>

    <section :class="styles.catalogSection" id="catalog">
      <div :class="styles.sectionHeading">
        <div>
          <p :class="styles.eyebrow">从一本书开始</p>
          <h2>这里有什么</h2>
        </div>
        <p :class="styles.bookCount">目前收录 <strong>{{ bookTotal }}</strong> 种图书</p>
      </div>

      <div :class="styles.stats" aria-label="馆藏统计">
        <div><strong>{{ copyTotal }}</strong><span>馆藏总数</span></div>
        <div><strong>{{ availableTotal }}</strong><span>可借阅</span></div>
        <div><strong>{{ borrowedTotal }}</strong><span>已借出</span></div>
      </div>

      <CatalogFilters
        :query="query"
        :category="category"
        :status="status"
        :categories="categories"
        @query-change="query = $event"
        @category-change="category = $event"
        @status-change="status = $event"
      />

      <div v-if="visibleBooks.length > 0" :class="styles.bookGrid">
        <BookCard
          v-for="(book, index) in visibleBooks"
          :key="book.id"
          :book="book"
          :index="index"
        />
      </div>

      <div v-else :class="styles.emptyState">
        <span>⌕</span>
        <h3>没有找到这本书</h3>
        <p>试试其他关键词或分类。</p>
      </div>
    </section>

    <footer :class="styles.footer" id="about">
      <span>班级共享书架</span>
      <span>让好书在同学之间流动</span>
    </footer>
  </main>
</template>
