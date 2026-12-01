<script setup>
import styles from "./NotFoundView.module.css";
</script>

<template>
  <main :class="styles.notFound">
    <p :class="styles.eyebrow">404 · PAGE NOT FOUND</p>
    <h1>没有找到这个页面</h1>
    <p>你访问的图书或页面不存在，返回目录继续浏览吧。</p>
    <RouterLink :class="styles.homeLink" :to="{ name: 'home' }">返回图书目录</RouterLink>
  </main>
</template>
