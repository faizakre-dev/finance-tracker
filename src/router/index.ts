import { createRouter, createWebHistory } from "@ionic/vue-router";
import type { RouteRecordRaw } from "vue-router";
import TabsPage from "../views/TabsPage.vue";

const routes: RouteRecordRaw[] = [
  { path: "/", redirect: "/tabs/dashboard" },
  {
    path: "/tabs/",
    component: TabsPage,
    children: [
      { path: "", redirect: "/tabs/dashboard" },
      { path: "dashboard", component: () => import("../views/DashboardPage.vue") },
      { path: "transactions", component: () => import("../views/TransactionsPage.vue") },
      { path: "budgets", component: () => import("../views/BudgetsPage.vue") },
      { path: "settings", component: () => import("../views/SettingsPage.vue") },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;
