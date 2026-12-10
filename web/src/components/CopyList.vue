<script setup>
import styles from "../views/BookDetailView.module.css";

defineProps({
  copies: { type: Array, required: true },
  myBorrowedCodes: { type: Array, default: () => [] },
  borrowerByCopy: { type: Object, default: () => ({}) },
  disabled: { type: Boolean, default: false },
});

const emit = defineEmits(["borrow", "return"]);
</script>

<template>
  <ul>
    <li v-for="copy in copies" :key="copy.code">
      <div>
        <strong>{{ copy.code }}</strong>
        <span>{{ copy.location }}</span>
        <small v-if="borrowerByCopy[copy.code]" :class="styles.copyBorrower">
          借阅人：{{ borrowerByCopy[copy.code] }}
        </small>
      </div>
      <div :class="styles.copyActions">
        <span :class="copy.status === 'available' ? styles.copyAvailable : styles.copyBorrowed">
          {{ copy.status === "available" ? "可借" : "借出中" }}
        </span>
        <button
          v-if="copy.status === 'available'"
          :class="styles.loanButton"
          type="button"
          :disabled="disabled"
          @click="emit('borrow', copy.code)"
        >
          借阅
        </button>
        <button
          v-else-if="myBorrowedCodes.includes(copy.code)"
          :class="styles.returnButton"
          type="button"
          :disabled="disabled"
          @click="emit('return', copy.code)"
        >
          归还
        </button>
        <span v-else :class="styles.copyBorrowed">借出中</span>
      </div>
    </li>
  </ul>
</template>
