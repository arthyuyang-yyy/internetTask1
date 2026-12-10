<script setup>
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { getAvailableCount, getBook } from "../api/books.js";
import { borrowBook, getBorrowings, returnBook } from "../api/borrowings.js";
import CopyList from "../components/CopyList.vue";
import styles from "./BookDetailView.module.css";
import { currentUser } from "../api/auth.js";
import { useRouter } from "vue-router";

const route = useRoute();
const router = useRouter();
const user = currentUser;
const book = ref(null);
const loading = ref(true);
const loadError = ref("");
const busy = ref(false);
const availableCount = computed(() => (book.value ? getAvailableCount(book.value) : 0));
const borrowedCount = computed(() => book.value?.copies.filter((copy) => copy.status === "borrowed").length || 0);
const actionMessage = ref("");
const myBorrowedCodes = ref([]);
const borrowerByCopy = ref({});

async function refreshMyBorrowings() {
  if (!user.value) {
    myBorrowedCodes.value = [];
    borrowerByCopy.value = {};
    return;
  }
  try {
    const records = await getBorrowings();
    myBorrowedCodes.value = records.filter((record) => !record.returnedAt && record.studentId === user.value?.studentId).map((record) => record.copyCode);
    borrowerByCopy.value = user.value?.role === "ADMIN"
      ? Object.fromEntries(records.filter((record) => !record.returnedAt).map((record) => [record.copyCode, record.studentId]))
      : {};
  } catch {
    myBorrowedCodes.value = [];
    borrowerByCopy.value = {};
  }
}

async function loadBook(id) {
  loading.value = true;
  loadError.value = "";
  try {
    book.value = await getBook(id);
    await refreshMyBorrowings();
  } catch (error) {
    loadError.value = error.message || "图书加载失败。";
  } finally {
    loading.value = false;
  }
}

watch(() => route.params.id, loadBook, { immediate: true });

async function handleBorrow(copyCode) {
  if (!user.value) {
    router.push({ name: "login", query: { redirect: route.fullPath } });
    return;
  }
  if (busy.value) return;
  busy.value = true;
  try {
    await borrowBook(book.value.id, copyCode);
    actionMessage.value = `已登记借阅 ${copyCode}，库存和记录已保存。`;
    await loadBook(book.value.id);
  } catch (error) {
    actionMessage.value = error.message || "借阅失败，请稍后重试。";
  } finally {
    busy.value = false;
  }
}

async function handleReturn(copyCode) {
  if (!user.value) {
    router.push({ name: "login", query: { redirect: route.fullPath } });
    return;
  }
  if (busy.value) return;
  busy.value = true;
  try {
    const records = await getBorrowings();
    const activeLoan = records.find((item) => item.bookId === book.value.id && item.copyCode === copyCode && !item.returnedAt && item.studentId === user.value?.studentId);
    if (!activeLoan) throw new Error("该副本当前没有未归还记录。");
    await returnBook(activeLoan.id);
    actionMessage.value = `已登记归还 ${copyCode}，库存和记录已更新。`;
    await loadBook(book.value.id);
  } catch (error) {
    actionMessage.value = error.message || "归还失败，请稍后重试。";
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <main v-if="loading" :class="styles.pageShell"><p role="status">正在加载图书…</p></main>
  <main v-else-if="loadError" :class="styles.pageShell"><p role="alert">{{ loadError }}</p></main>
  <main v-else-if="book" :class="styles.pageShell">
    <header :class="styles.header">
      <RouterLink :class="styles.brand" :to="{ name: 'home' }">
        <span :class="styles.brandIcon">书</span>
        <span>班级共享书架</span>
      </RouterLink>
      <div :class="styles.headerLinks">
        <RouterLink :class="styles.recordsLink" :to="{ name: 'records' }">{{ user?.role === 'ADMIN' ? '全体借阅' : '我的借阅' }}</RouterLink>
        <RouterLink :class="styles.backLink" :to="{ name: 'home', query: route.query }">← 返回图书目录</RouterLink>
      </div>
    </header>

    <nav :class="styles.breadcrumb" aria-label="当前位置">
      <RouterLink :to="{ name: 'home', query: route.query }">图书目录</RouterLink>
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
          <div><span>当前借出</span><strong>{{ borrowedCount }} 本</strong></div>
        </div>
        <p v-if="actionMessage" :class="styles.actionMessage" role="status">{{ actionMessage }}</p>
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
        <p v-if="!book.copies.length" :class="styles.demoNote">当前没有馆藏副本。</p>
        <CopyList
          v-else
          :copies="book.copies"
          :my-borrowed-codes="myBorrowedCodes"
          :borrower-by-copy="borrowerByCopy"
          :disabled="busy"
          @borrow="handleBorrow"
          @return="handleReturn"
        />
        <p :class="styles.demoNote">
          借阅记录按学号分别保存；学生登录后可借还图书，书目管理由管理员负责。
        </p>
      </div>
    </section>

    <footer :class="styles.footer">
      <span>班级共享书架</span>
      <RouterLink :to="{ name: 'home', query: route.query }">返回首页</RouterLink>
    </footer>
  </main>
  <main v-else :class="styles.pageShell">
    <h1>没有找到这本书</h1>
    <RouterLink :to="{ name: 'home' }">返回图书目录</RouterLink>
  </main>
</template>
