<script setup>
import { onMounted, ref, watch } from "vue";
import { books, loans, restoreLibrary, saveLibrary } from "./data/books.js";

const storageReady = ref(false);

// 根组件只挂载一次：先恢复数据，再监听共享数据的深层变化。
onMounted(() => {
  restoreLibrary();
  storageReady.value = true;
});

watch(
  [books, loans],
  () => {
    if (storageReady.value) saveLibrary();
  },
  { deep: true },
);
</script>

<template>
  <RouterView />
</template>
