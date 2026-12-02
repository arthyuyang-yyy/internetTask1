<script setup>
import styles from "../views/HomeView.module.css";

defineProps({
  query: { type: String, required: true },
  category: { type: String, required: true },
  status: { type: String, required: true },
  categories: { type: Array, required: true },
});

const emit = defineEmits(["query-change", "category-change", "status-change"]);

const statuses = [
  { value: "all", label: "全部状态" },
  { value: "available", label: "有可借副本" },
  { value: "borrowed", label: "全部借出" },
];
</script>

<template>
  <div :class="styles.catalogTools">
    <label :class="styles.searchBox">
      <span aria-hidden="true">⌕</span>
      <input
        :value="query"
        type="search"
        placeholder="搜索书名、作者或分类"
        aria-label="搜索书名、作者或分类"
        @input="emit('query-change', $event.target.value)"
      />
      <kbd>⌘ K</kbd>
    </label>

    <div :class="styles.filterGroups">
      <div :class="styles.filterRow" aria-label="图书分类">
        <span :class="styles.filterLabel">分类</span>
        <button
          v-for="item in categories"
          :key="item"
          :class="category === item ? styles.categoryActive : styles.category"
          type="button"
          @click="emit('category-change', item)"
        >
          {{ item }}
        </button>
      </div>

      <div :class="styles.filterRow" aria-label="借阅状态">
        <span :class="styles.filterLabel">状态</span>
        <button
          v-for="item in statuses"
          :key="item.value"
          :class="status === item.value ? styles.categoryActive : styles.category"
          type="button"
          @click="emit('status-change', item.value)"
        >
          {{ item.label }}
        </button>
      </div>
    </div>
  </div>
</template>
