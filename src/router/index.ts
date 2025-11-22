import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import MainLayout from '@/layouts/MainLayout.vue'
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'main',
      component: MainLayout,
      children: [
        {
          path: '/',
          name: 'home',
          component: HomeView,
          meta: {
            title: 'Home'
          }
        },

        {
          path: '/variant-visualization',
          name: 'VariantVisualization',

          meta: {
            title: 'Variant Visualization'
          },
          redirect: '/variant-visualization/VCF',
          component: () => import('@/views/VariantVisualization.vue'),
          children: [
            { path: 'VCF', name: 'VCF', component: () => import('@/components/VcfTab.vue') },
            { path: 'IGV', name: 'IGV', component: () => import('@/components/IgvTab.vue') },
            {
              path: 'SNP',
              name: 'SNP',
              props: true,
              component: () => import('@/components/SNP.vue')
            }
          ]
        },
        {
          path: '/population-genetics',
          name: 'PopulationGenetics',

          meta: {
            title: 'Population Genetics'
          },
          redirect: '/population-genetics/PCA',
          component: () => import('@/views/PopulationGenetics.vue'),
          children: [
            { path: 'PCA', name: 'PCA', component: () => import('@/components/PcaTab.vue') },
            {
              path: 'Admixture',
              name: 'Admixture',
              component: () => import('@/components/AdmixtureTab.vue')
            }
          ]
        }
      ]
    },
    {
      path: '/phenotype',
      name: 'Layout',
      redirect: '/phenotype-data',
      component: MainLayout,
      meta: {
        title: 'Phenotype Data'
      },
      children: [
        {
          path: '/phenotype-data',
          name: 'PhenotypeData',
          meta: {
            title: 'Phenotype Table'
          },
          component: () => import('@/views/PhenotypeData.vue')
        },
        {
          path: '/phenotype/:name',
          name: 'PheneotypeDetail',

          component: () => import('@/views/PhenotypeDetail.vue'),
          props: true
        },
        {
          path: '/accession-info/:id',
          name: 'AccessionInfo',

          component: () => import('@/views/AccessionInfo.vue'),
          props: true
        },
        {
          path: '/phenotype-data/compare/:name',
          name: 'PhenotypeCompare',

          component: () => import('@/views/PhenotypeCompare.vue'),
          meta: {
            title: 'Compared'
          },
          props: true
        }
      ]
    },
    {
      path: '/gwas-variant',
      name: 'LayoutGwas',
      redirect: '/gwas',
      component: MainLayout,
      meta: {
        title: 'GWAS & variant annotation'
      },
      children: [
        {
          path: '/gwas',
          name: 'gwas',
          meta: {
            title: 'GWAS explorer'
          },
          component: () => import('@/views/GwasVariantAnnotation.vue')
        },
        {
          path: '/gene/:id',
          name: 'gene',

          props: true,
          component: () => import('@/views/VariantAnnotation.vue')
        },
        {
          path: '/variant/:id',
          name: 'variant',

          props: true,
          component: () => import('@/views/VariantAnnotation2.vue')
        }
      ]
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginPage.vue')
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('@/views/RegisterPage.vue')
    },
    {
      path: '/reset-password',
      name: 'resetPassword',
      component: () => import('@/views/ResetPassword.vue')
    },
    {
      path: '/send-reset-email',
      name: 'sendResetEmail',
      component: () => import('@/views/SendResetEmail.vue')
    },
    {
      path: '/create-new-password/:uid/:token',
      name: 'createNewPassword',
      props: true,
      component: () => import('@/views/CreateNewPassword.vue')
    },
    {
      path: '/reset-password-result',
      name: 'resetPasswordResult',

      component: () => import('@/views/ResetPasswordResult.vue')
    },
    {
      path: '/user-not-active',
      name: 'UserNotActive',
      component: () => import('@/views/UserNotActive.vue')
    },
    {
      path: '/user-not-approve',
      name: 'UserNotApprove',
      component: () => import('@/views/UserNotApprove.vue')
    },
    {
      path: '/user',
      name: 'User',
      component: MainLayout,
      redirect: '/user/profile',
      children: [
        {
          path: 'profile',
          name: 'UserProfile',
          component: () => import('@/views/UserProfile.vue'),
          meta: {
            title: 'User Profile'
          }
        }
      ]
    },
    {
      path: '/admin',
      name: 'Admin',
      component: MainLayout,
      redirect: '/admin/approved-users',

      children: [
        {
          path: 'permission',
          name: 'Permission',
          component: () => import('@/views/PermissionPage.vue'),
          meta: {
            title: 'Data Management'
          }
        },
        {
          path: 'approved-users',
          name: 'ApprovedUsers',
          component: () => import('@/views/ApprovedUsers.vue'),
          meta: {
            title: 'User management'
          }
        },
        {
          path: 'users-management',
          name: 'UserList',
          component: () => import('@/views/UserList.vue'),
          meta: {
            title: 'User Management'
          }
        }
      ]
    },
    {
      path: '/gwas-data-management',
      name: 'gwasDataManagement',
      component: MainLayout,
      redirect: '/gwas-data-management/experiments',
      meta: {
        title: 'Gwas Data Management'
      },
      children: [
        {
          path: 'experiment-create',
          name: 'ExperimentsPage',
          component: () => import('@/views/GWAS/ExperimentsPage.vue'),
          meta: {
            title: 'Create Experiment'
          }
        },

        {
          path: 'experiments-detail/:id',
          name: 'ExperimentsDetail',
          component: () => import('@/views/GWAS/ExperimentsDetail.vue'),
          props: true
        },
        {
          path: 'experiment-phenotypes/:id',
          name: 'ExperimentsPhenotype',
          component: () => import('@/views/GWAS/ExperimentsPhenotype.vue'),
          props: true
        },
        {
          path: 'experiments',
          name: 'gwasDataManagementExperiments',
          meta: {
            title: 'Experiments'
          },
          props: true,
          component: () => import('@/views/GWAS/DataManagement.vue')
        }
      ]
    },
    {
      path: '/phenotype-data-manage',
      name: 'phenotypeDataManage',
      component: MainLayout,
      redirect: '/phenotype-data-manage/experiments',
      meta: {
        title: 'Phenotype Data Manage'
      },
      children: [
        {
          path: 'experiments',
          name: 'experimentsPhenotypeDataManage',
          meta: {
            title: 'Experiments'
          },

          component: () => import('@/views/PhenotypeDataManage.vue')
        },
        {
          path: 'experiment-phenotype-create',
          name: 'experimentPhenotypeCreate',
          meta: {
            title: 'Create Experiment'
          },

          component: () => import('@/views/ExperimentPhenotypeCreate.vue')
        }
      ]
    },
    {
      path: '/exception',
      name: 'Exception',
      component: MainLayout,
      children: [
        {
          path: '/401',
          name: '401',
          component: () => import('@/views/ForbiddenPage.vue')
        }
      ]
    },
    {
      path: '/activate/:uid/:token',
      name: 'Activation',
      props: true,
      component: () => import('@/views/ActivationUser.vue')
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: () => import('@/views/NotFound.vue')
    }
  ]
})

export default router
