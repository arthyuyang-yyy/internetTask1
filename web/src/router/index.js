import { createRouter, createWebHistory } from "vue-router";
import BookDetailView from "../views/BookDetailView.vue";
import HomeView from "../views/HomeView.vue";
import ManageBooksView from "../views/ManageBooksView.vue";
import NotFoundView from "../views/NotFoundView.vue";
import RecordsView from "../views/RecordsView.vue";
import LoginView from "../views/LoginView.vue";
import { currentUser, getToken, refreshSession } from "../api/auth.js";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      name: "home",
      component: HomeView,
    },
    {
      path: "/login",
      name: "login",
      component: LoginView,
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
      meta: { requiresAuth: true },
    },
    {
      path: "/manage",
      name: "manage-books",
      component: ManageBooksView,
      meta: { requiresAdmin: true },
    },
    {
      path: "/:pathMatch(.*)*",
      name: "not-found",
      component: NotFoundView,
    },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (to.hash) return { el: to.hash, behavior: "smooth" };
    if (savedPosition) return savedPosition;
    return { top: 0 };
  },
});

router.beforeEach(async (to) => {
  if (getToken()) await refreshSession();
  if (to.meta.requiresAdmin && currentUser.value?.role !== "ADMIN") {
    return currentUser.value ? { name: "home" } : { name: "login", query: { redirect: to.fullPath } };
  }
  if (to.meta.requiresAuth && !currentUser.value) return { name: "login", query: { redirect: to.fullPath } };
  return true;
});

export default router;
