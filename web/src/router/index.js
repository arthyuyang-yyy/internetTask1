import { createRouter, createWebHistory } from "vue-router";
import BookDetailView from "../views/BookDetailView.vue";
import HomeView from "../views/HomeView.vue";
import ManageBooksView from "../views/ManageBooksView.vue";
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
    },
    {
      path: "/records",
      name: "records",
      component: RecordsView,
    },
    {
      path: "/manage",
      name: "manage-books",
      component: ManageBooksView,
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
