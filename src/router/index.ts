import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '@/views/HomePage.vue'
import DetailedContactPage from '@/views/DetailedContactPage.vue'
import LoginPage from '@/views/LoginPage.vue'
import NotFoundPage from '@/views/NotFoundPage.vue'
import ForgotPasswordPage from '@/views/ForgotPasswordPage.vue'
import AdminPage from '@/views/AdminPage.vue'
import StructurePage from '@/views/StructurePage.vue'
import CompanyPage from '@/views/CompanyPage.vue'
import { useNotificationStore } from '@/stores/notificationStore'
import { useAuthStore } from '@/stores/authStore'
import { useUser } from '@/composables/permissions'
import Changepassword from '@/views/Changepassword.vue'
import officeList from '@/components/forms/structure/office/officeList.vue'
import divisionList from '@/components/forms/structure/division/divisionList.vue'
import departmentList from '@/components/forms/structure/department/departmentList.vue'
import groupList from '@/components/forms/structure/group/groupList.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      alias: '/employees',
      name: 'home',
      children: [
        {
          path: '',
          name: 'homePage',
          component: HomePage,
        },
        {
          path: '/details/:id',
          name: 'contactDetails',
          component: DetailedContactPage,
        },
      ],
    },
    {
      path: '/login',
      name: 'login',
      component: LoginPage,
      meta: {
        hideNavbar: true,
      },
    },
    {
      path: '/changepassword',
      name: 'changepassword',
      component: Changepassword,
      meta: {
        hideNavbar: true,
        requiresAuth: true,
      },
    },
    {
      path: '/:catchAll(.*)',
      name: 'notFound',
      component: NotFoundPage,
    },
    {
      path: '/forgotPassword',
      name: 'forgotPassword',
      component: ForgotPasswordPage,
      meta: {
        hideNavbar: true,
      },
    },
    {
      path: '/admin',
      name: 'adminPage',
      component: AdminPage,
      meta: {
        requiresAuth: true,
      },
    },
    {
      path: '/structure',
      name: 'structurePage',
      component: StructurePage,
      meta: {
        requiresAuth: true,
      },
      children: [
        {
          path: '',
          name: 'officeList',
          component: officeList,
        },
        {
          path: 'division',
          name: 'divisionList',
          component: divisionList,
        },
        {
          path: 'department',
          name: 'departmentList',
          component: departmentList,
        },
        {
          path: 'group',
          name: 'groupList',
          component: groupList,
        },
      ],
    },

    {
      path: '/companies',
      name: 'companyPage',
      component: CompanyPage,
      meta: {
        requiresAuth: true,
      },
    },
  ],
})
router.beforeEach(async (to, from, next) => {
  const { user, fetchUser } = useUser()
  const auth = useAuthStore()
  await auth.refreshAuth()

  if (to.meta.requiresAuth && !auth.loggedIn) {
    return next({ name: 'login' })
  }

  if (to.name === 'login' && auth.loggedIn) {
    return next({ name: 'homePage' })
  }

  if (!user.value) {
    await fetchUser()
  }

  if (to.name === 'adminPage' && user.value?.username !== 'admin') {
    return next({ name: 'homePage' })
  }

  next()
})

router.afterEach(() => {
  const store = useNotificationStore()
  store.clear()
})

export default router
