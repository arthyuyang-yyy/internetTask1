<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { RouterLink } from "vue-router";
import { addBook, deleteBook, getBooks, updateBook } from "../api/books.js";

const books = ref([]);
const loading = ref(true);
const busy = ref(false);
const message = ref("");
const isError = ref(false);
const editingId = ref(null);
const form = reactive({
  title: "",
  author: "",
  category: "",
  stock: 0,
  location: "",
  mark: "",
  summary: "",
  description: "",
});

const pageTitle = computed(() => (editingId.value === null ? "添加图书" : "编辑图书"));

async function reloadBooks() {
  books.value = await getBooks();
}

onMounted(async () => {
  try {
      await reloadBooks();
  } catch (error) {
    message.value = error.message || "图书加载失败。";
    isError.value = true;
  } finally {
    loading.value = false;
  }
});

function clearForm() {
  editingId.value = null;
  Object.assign(form, {
    title: "",
    author: "",
    category: "",
    stock: 0,
    location: "",
    mark: "",
    summary: "",
    description: "",
  });
}

function startEdit(book) {
  editingId.value = book.id;
  Object.assign(form, {
    title: book.title,
    author: book.author,
    category: book.category,
    stock: book.copies.length,
    location: book.copies[0]?.location || "",
    mark: book.mark,
    summary: book.summary,
    description: book.description,
  });
  message.value = "";
}

async function submitBook() {
  if (busy.value) return;
  busy.value = true;
  message.value = "";
  try {
    if (editingId.value === null) {
      await addBook({ ...form });
      message.value = "图书添加成功。";
    } else {
      await updateBook(editingId.value, { ...form });
      message.value = "图书信息已保存。";
    }
    await reloadBooks();
    isError.value = false;
    clearForm();
  } catch (error) {
    message.value = error.message || "保存失败，请检查填写内容。";
    isError.value = true;
  } finally {
    busy.value = false;
  }
}

async function removeBook(book) {
  if (busy.value) return;
  busy.value = true;
  try {
    await deleteBook(book.id);
    await reloadBooks();
    message.value = `《${book.title}》已删除。`;
    isError.value = false;
    if (editingId.value === book.id) clearForm();
  } catch (error) {
    message.value = error.message || "删除失败。";
    isError.value = true;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <main class="manage-page">
    <header class="manage-header">
      <RouterLink
        class="manage-brand"
        :to="{ name: 'home' }"
      >班级共享书架</RouterLink>
      <nav aria-label="页面导航">
        <RouterLink :to="{ name: 'home' }">图书目录</RouterLink>
        <RouterLink :to="{ name: 'records' }">我的借阅</RouterLink>
      </nav>
    </header>

    <section class="manage-content">
      <p class="manage-eyebrow">
        LIBRARY MANAGEMENT
      </p>
      <h1>图书管理</h1>
      <p class="manage-intro">
        维护数据库中的图书信息。当前使用演示账号，尚未设置管理员权限。
      </p>

      <p
        v-if="message"
        class="manage-message"
        :class="{ error: isError }"
        role="status"
      >
        {{ message }}
      </p>

      <form
        class="book-form"
        @submit.prevent="submitBook"
      >
        <h2>{{ pageTitle }}</h2>
        <div class="form-grid">
          <label>书名<input
            v-model.trim="form.title"
            required
            maxlength="100"
          ></label>
          <label>作者<input
            v-model.trim="form.author"
            required
            maxlength="100"
          ></label>
          <label>分类<input
            v-model.trim="form.category"
            maxlength="40"
          ></label>
          <label>库存（非负整数）<input
            v-model.number="form.stock"
            type="number"
            min="0"
            step="1"
            required
          ></label>
          <label>馆藏位置<input
            v-model.trim="form.location"
            maxlength="80"
          ></label>
          <label>封面标记<input
            v-model.trim="form.mark"
            maxlength="50"
            placeholder="CLASS LIBRARY"
          ></label>
          <label class="wide">简介<input
            v-model.trim="form.summary"
            maxlength="200"
          ></label>
          <label class="wide">详细介绍<textarea
            v-model.trim="form.description"
            rows="3"
            maxlength="1000"
          /></label>
        </div>
        <div class="form-actions">
          <button
            class="primary-action"
            type="submit"
            :disabled="busy"
          >
            {{ busy ? "正在保存…" : "保存图书" }}
          </button>
          <button
            v-if="editingId !== null"
            type="button"
            :disabled="busy"
            @click="clearForm"
          >
            取消编辑
          </button>
        </div>
      </form>

      <section class="book-list-section">
        <h2>现有图书 <span>{{ books.length }} 种</span></h2>
        <p
          v-if="loading"
          role="status"
        >
          正在加载图书…
        </p>
        <p v-else-if="!books.length">
          暂无图书，请使用上方表单添加。
        </p>
        <ul
          v-else
          class="managed-books"
        >
          <li
            v-for="book in books"
            :key="book.id"
          >
            <div>
              <strong>{{ book.title }}</strong>
              <span>{{ book.author }} · {{ book.category }} · 库存 {{ book.copies.length }}</span>
            </div>
            <div class="row-actions">
              <button
                type="button"
                :disabled="busy"
                @click="startEdit(book)"
              >
                编辑
              </button>
              <button
                type="button"
                :disabled="busy"
                @click="removeBook(book)"
              >
                删除
              </button>
            </div>
          </li>
        </ul>
      </section>
    </section>
  </main>
</template>

<style>
.manage-page { min-height: 100vh; color: #343a33; background: #fbfaf6; }
.manage-header { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 22px max(6vw, calc((100vw - 1120px) / 2)); border-bottom: 1px solid #e8e6dc; }
.manage-brand { font-weight: 700; }
.manage-header nav { display: flex; gap: 24px; }
.manage-header a:hover { color: #708366; }
.manage-content { width: min(920px, calc(100% - 40px)); margin: 48px auto; }
.manage-eyebrow { color: #7e8a70; font-size: 13px; letter-spacing: .12em; }
.manage-content h1 { margin: 8px 0; font-size: 36px; }
.manage-intro { margin-bottom: 28px; color: #73786f; }
.manage-message { padding: 12px 16px; border-radius: 10px; background: #e9f0e4; }
.manage-message.error { color: #8d3d32; background: #fae8e3; }
.book-form, .book-list-section { margin-top: 24px; padding: 24px; border: 1px solid #e8e6dc; border-radius: 16px; background: white; }
.book-form h2, .book-list-section h2 { margin: 0 0 20px; font-size: 22px; }
.form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.form-grid label { display: grid; gap: 7px; font-size: 14px; }
.form-grid input, .form-grid textarea { width: 100%; padding: 10px 12px; border: 1px solid #d9dbd2; border-radius: 8px; background: #fff; }
.form-grid .wide { grid-column: 1 / -1; }
.form-actions, .row-actions { display: flex; gap: 10px; margin-top: 18px; }
.form-actions button, .row-actions button { padding: 9px 14px; border: 1px solid #d9dbd2; border-radius: 8px; background: white; cursor: pointer; }
.form-actions .primary-action { color: white; border-color: #708366; background: #708366; }
.form-actions button:disabled, .row-actions button:disabled { cursor: wait; opacity: .6; }
.book-list-section h2 span { color: #81867d; font-size: 14px; font-weight: 400; }
.managed-books { margin: 0; padding: 0; list-style: none; }
.managed-books li { display: flex; align-items: center; justify-content: space-between; gap: 18px; padding: 15px 0; border-top: 1px solid #eeede8; }
.managed-books li > div:first-child { display: grid; gap: 5px; }
.managed-books li span { color: #73786f; font-size: 14px; }
.row-actions { margin: 0; }
@media (max-width: 640px) { .manage-header { align-items: flex-start; flex-direction: column; } .form-grid { grid-template-columns: 1fr; } .form-grid .wide { grid-column: auto; } .managed-books li { align-items: flex-start; flex-direction: column; } }
</style>
