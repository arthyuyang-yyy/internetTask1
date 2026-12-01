<script setup>
import { computed, ref } from "vue";
import { books, getAvailableCount } from "../data/books.js";
import styles from "./HomeView.module.css";

const categories = ["全部", "文学", "历史", "心理", "科普"];
const query = ref("");
const category = ref("全部");

const visibleBooks = computed(() => {
  const normalizedQuery = query.value.trim().toLowerCase();

  return books.filter((book) => {
    const matchesCategory = category.value === "全部" || book.category === category.value;
    const matchesQuery =
      !normalizedQuery ||
      `${book.title} ${book.author} ${book.category}`.toLowerCase().includes(normalizedQuery);

    return matchesCategory && matchesQuery;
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
        <p :class="styles.bookCount">目前收录 <strong>{{ books.length }}</strong> 本书</p>
      </div>

      <div :class="styles.catalogTools">
        <label :class="styles.searchBox">
          <span aria-hidden="true">⌕</span>
          <input
            v-model="query"
            type="search"
            placeholder="搜索书名、作者或分类"
            aria-label="搜索书名、作者或分类"
          />
          <kbd>⌘ K</kbd>
        </label>
        <div :class="styles.categories" aria-label="图书分类">
          <button
            v-for="item in categories"
            :key="item"
            :class="category === item ? styles.categoryActive : styles.category"
            type="button"
            @click="category = item"
          >
            {{ item }}
          </button>
        </div>
      </div>

      <div v-if="visibleBooks.length > 0" :class="styles.bookGrid">
        <article v-for="(book, index) in visibleBooks" :key="book.id" :class="styles.bookCard">
          <RouterLink
            :class="styles.bookCoverLink"
            :to="{ name: 'book-detail', params: { id: book.id } }"
            :aria-label="`查看《${book.title}》详情`"
          >
            <div :class="[styles.bookCover, styles[book.color]]">
              <span :class="styles.coverIndex">{{ String(index + 1).padStart(2, "0") }}</span>
              <span :class="styles.coverMark">{{ book.mark }}</span>
              <span :class="styles.coverTitle">{{ book.title }}</span>
              <span :class="styles.coverAuthor">{{ book.author }}</span>
              <span :class="styles.coverDecoration" aria-hidden="true">✳</span>
            </div>
          </RouterLink>
          <div :class="styles.bookInfo">
            <div>
              <h3>{{ book.title }}</h3>
              <p>{{ book.author }} <span>·</span> {{ book.category }}</p>
              <RouterLink
                :class="styles.detailLink"
                :to="{ name: 'book-detail', params: { id: book.id } }"
              >
                查看详情 <span aria-hidden="true">→</span>
              </RouterLink>
            </div>
            <span :class="getAvailableCount(book) > 0 ? styles.available : styles.unavailable">
              <i />
              {{ getAvailableCount(book) > 0 ? `可借 ${getAvailableCount(book)} 本` : "暂时借完" }}
            </span>
          </div>
        </article>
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
