<script setup>
import { getAvailableCount } from "../data/books.js";
import { useRoute } from "vue-router";
import styles from "../views/HomeView.module.css";

const route = useRoute();

defineProps({
  book: { type: Object, required: true },
  index: { type: Number, required: true },
});
</script>

<template>
  <article :class="styles.bookCard">
    <RouterLink
      :class="styles.bookCoverLink"
      :to="{ name: 'book-detail', params: { id: book.id }, query: route.query }"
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
          :to="{ name: 'book-detail', params: { id: book.id }, query: route.query }"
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
</template>
