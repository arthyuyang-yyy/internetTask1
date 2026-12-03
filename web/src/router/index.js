import { createRouter, createWebHistory } from "vue-router";
import { books } from "../data/books.js";
import BookDetailView from "../views/BookDetailView.vue";
import HomeView from "../views/HomeView.vue";
import NotFoundView from "../views/NotFoundView.vue";
import RecordsView from "../views/RecordsView.vue";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      name: "home",
      component: HomeView,
    },
    {
      path: "/books/:id",
      name: "book-detail",
      component: BookDetailView,
      beforeEnter: (to) => {
        const exists = books.some((book) => book.id === Number(to.params.id));
        return exists ? true : { name: "not-found" };
      },
    },
    {
      path: "/records",
      name: "records",
      component: RecordsView,
    },
    {
      path: "/:pathMatch(.*)*",
      name: "not-found",
      component: NotFoundView,
    },
  ],
  scrollBehavior() {
    return { top: 0 };
  },
});

export default router;
