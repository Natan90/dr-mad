import { createRouter, createWebHistory } from 'vue-router'
import ShopView from "@/views/ShopView.vue";
import ShopHome from "@/views/ShopHome.vue";
import BankView from "@/views/BankView.vue";
import BankHome from "@/views/BankHome.vue";

const routes = [
  // ==================== SHOP ROUTES ====================
  {
    path: '/shop',
    name: 'shop',
    component: ShopView,
    children: [
      {
        path: 'home',
        alias: '',
        name: 'shophome',
        components: {
          shopmain: ShopHome
        }
      },
      {
        path: 'login',
        name: 'shoplogin',
        components: {
          shopmain: () => import('@/views/ShopLoginView.vue')
        }
      },
      {
        path: 'logout',
        name: 'shoplogout',
        components: {
          shopmain: () => import('@/views/ShopLogout.vue')
        }
      },
      {
        path: 'buy',
        name: 'shopbuy',
        components: {
          shopmain: () => import('@/views/ShopBuy.vue')
        }
      },
      {
        path: 'pay/:orderUuid?',
        name: 'shoppay',
        components: {
          shopmain: () => import('@/views/ShopPay.vue')
        },
        props: {
          shopmain: true
        }
      },
      {
        path: 'orders',
        name: 'shoporders',
        components: {
          shopmain: () => import('@/views/ShopOrders.vue')
        }
      }
    ]
  },
  // ==================== BANK ROUTES ====================
  {
    path: '/bank',
    name: 'bank',
    component: BankView,
    children: [
      {
        path: 'home',
        alias: '',
        name: 'bankhome',
        components: {
          bankmain: BankHome
        }
      },
      {
        path: 'account',
        name: 'bankaccount',
        components: {
          bankmain: () => import('@/views/BankAccount.vue')
        }
      },
      {
        path: 'amount',
        name: 'bankamount',
        components: {
          bankmain: () => import('@/views/BankAmount.vue')
        }
      },
      {
        path: 'operation',
        name: 'bankoperation',
        components: {
          bankmain: () => import('@/views/BankOperation.vue')
        }
      },
      {
        path: 'history',
        name: 'bankhistory',
        components: {
          bankmain: () => import('@/views/BankHistory.vue')
        }
      },
      {
        path: 'logout',
        name: 'banklogout',
        components: {
          bankmain: () => import('@/views/BankLogout.vue')
        }
      }
    ]
  },
  // ==================== DEFAULT ROUTE ====================
  {
    path: '/',
    redirect: '/shop'
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: routes,
})

export default router
