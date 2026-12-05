<script setup>
import { restoreLibrary } from "./data/books.js";

// 在首次路由渲染前恢复本地数据，业务数据更新时由 API 模块负责保存。
restoreLibrary();
</script>

<template>
  <RouterView />
</template>
