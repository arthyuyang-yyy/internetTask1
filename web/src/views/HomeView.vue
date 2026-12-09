<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { getAvailableCount, getBooks } from "../api/books.js";
import BookCard from "../components/BookCard.vue";
import CatalogFilters from "../components/CatalogFilters.vue";
import styles from "./HomeView.module.css";
import { currentUser, logout } from "../api/auth.js";

// 分类选项与当前演示书目保持一致。
const books = ref([]);
const loading = ref(true);
const loadError = ref("");
const categories = computed(() => ["全部", ...new Set(books.value.map((book) => book.category))]);
const route = useRoute();
const router = useRouter();
const user = currentUser;
const query = ref(typeof route.query.keyword === "string" ? route.query.keyword : "");
const category = ref(typeof route.query.category === "string" ? route.query.category : "全部");
const status = ref(["all", "available", "borrowed"].includes(route.query.status) ? route.query.status : "all");

onMounted(async () => {
  try {
    books.value = await getBooks();
  } catch (error) {
    loadError.value = error.message || "图书加载失败，请稍后重试。";
  } finally {
    loading.value = false;
  }
});

function updateRouteQuery() {
  const nextQuery = { ...route.query };
  if (query.value.trim()) nextQuery.keyword = query.value.trim();
  else delete nextQuery.keyword;
  if (category.value !== "全部") nextQuery.category = category.value;
  else delete nextQuery.category;
  if (status.value !== "all") nextQuery.status = status.value;
  else delete nextQuery.status;

  router.replace({ name: "home", query: nextQuery });
}

function changeQuery(value) {
  query.value = value;
  updateRouteQuery();
}

function changeCategory(value) {
  category.value = value;
  updateRouteQuery();
}

function changeStatus(value) {
  status.value = value;
  updateRouteQuery();
}

function signOut() {
  logout();
  router.push({ name: "home" });
}

// URL 查询参数变化时（包括前进/后退）同步输入框和筛选按钮。
watch(
  () => route.query,
  (routeQuery) => {
    query.value = typeof routeQuery.keyword === "string" ? routeQuery.keyword : "";
    category.value = typeof routeQuery.category === "string" ? routeQuery.category : "全部";
    status.value = ["all", "available", "borrowed"].includes(routeQuery.status)
      ? routeQuery.status
      : "all";
  },
);

const bookTotal = computed(() => books.value.length);
const copyTotal = computed(() => books.value.reduce((total, book) => total + book.copies.length, 0));
const availableTotal = computed(() =>
  books.value.reduce((total, book) => total + getAvailableCount(book), 0),
);
const borrowedTotal = computed(() => copyTotal.value - availableTotal.value);

const visibleBooks = computed(() => {
  const normalizedQuery = query.value.trim().toLowerCase();

  return books.value.filter((book) => {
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
        <RouterLink :class="styles.navActive" :to="{ name: 'home', hash: '#catalog', query: route.query }">图书目录</RouterLink>
        <a href="#catalog">关于书架</a>
        <RouterLink v-if="user" :to="{ name: 'records' }">{{ user.role === 'ADMIN' ? '全体借阅' : '我的借阅' }}</RouterLink>
        <RouterLink v-if="user?.role === 'ADMIN'" :to="{ name: 'manage-books' }">图书管理</RouterLink>
      </nav>

      <div :class="styles.accountActions">
        <template v-if="user">
          <span>{{ user.role === 'ADMIN' ? '管理员' : user.studentId }}</span>
          <button type="button" @click="signOut">退出</button>
        </template>
        <RouterLink v-else :class="styles.readerLink" :to="{ name: 'login' }">登录 / 注册 <span>↗</span></RouterLink>
      </div>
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
        @query-change="changeQuery"
        @category-change="changeCategory"
        @status-change="changeStatus"
      />

      <p v-if="loading" role="status">正在加载图书…</p>
      <p v-else-if="loadError" role="alert">{{ loadError }}</p>
      <div v-else-if="visibleBooks.length > 0" :class="styles.bookGrid">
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

    <footer :class="styles.footer">
      <span>班级共享书架</span>
      <span>让好书在同学之间流动</span>
    </footer>
  </main>
</template>
