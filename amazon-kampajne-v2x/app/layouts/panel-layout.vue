<script setup lang="ts">
import { Icon } from '@iconify/vue';
import type Dialog from '~/components/ui/dialog.vue';
const authStore = useAuthStore()

const dialogUser = ref<InstanceType<typeof Dialog>>()

useHead({
  htmlAttrs: {
    lang: 'tr'
  },
  title: "Panel"
})

interface MenuItem {
  label: string;
  icon: string;
  to: string;
  external?: boolean;
  type?: 'link' | 'button'
}
const menuItems = ref<MenuItem[]>([
  { label: "/Başlangıç", icon: "material-symbols-light:house-rounded", to: "/panel" },
  { label: "Test", icon: "arcticons:dns-test", to: "/panel/test" },
  { label: "Siteyi aç", icon: "solar:forward-linear", to: "/", external: true },
]);


const userDialogData = ref({
  password: null as string | null,
  newPassword: null as string | null,
  error: null as string | null
})
const userActions = {
  reset: function () {
    userDialogData.value.password = null
    userDialogData.value.newPassword = null
    userDialogData.value.error = null
  },

  updatePass: function () {
    this.reset()
    dialogUser.value?.open()
  },
  handleUpdatePass: async function () {
    try {
      const res = await $fetch('/api/auth/password', {
        method: 'POST',
        body: {
          password: userDialogData.value.password,
          newPassword: userDialogData.value.newPassword
        }
      })
      dialogUser.value?.close()
      this.reset()
    } catch (error: any) {
      userDialogData.value.error = error.data.message || 'Hata!!'
    }
  },

  logout: async () => {
    await authStore.logout()
    return navigateTo('/')
  }
}

const generatePassword = () => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()";
  let password = "";
  for (let i = 0; i < 12; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  userDialogData.value.newPassword = password
};
</script>

<template>
  <div class="dashboard">
    <!-- update pass -->
    <UiDialog ref="dialogUser" title="Şifremi güncelle">
      <p class="mb:4">Şifrenizi güncelleyin</p>
      <div class="flex fd:col gap:4">
        <!-- item -->
        <div class="flex fd:col">
          <label class="fw:600">Mevcut şifre:</label>
          <input type="text" placeholder="******" v-model="userDialogData.password">
        </div>
        <!-- item -->
        <div class="flex fd:col">
          <label class="fw:600">Yeni şifre:</label>
          <input type="text" placeholder="******" v-model="userDialogData.newPassword">
        </div>
        <div>
          <button @click="generatePassword"
            class="px:8 py:1 bg:slate-200 hover@bg:slate-300  fw:500 round:2">üret</button>
        </div>
      </div>
      <UiAlert class="mt:5" v-if="userDialogData.error" type="danger" :message="userDialogData.error" />
      <div class="w:max ms:auto mt:8 flex gap:2">
        <button @click="dialogUser?.close"
          class="h:box-3 px:6 bg:gray-200 hover@bg:gray-300 round:3 fw:500">Vazgeç</button>
        <button @click="userActions.handleUpdatePass"
          class="h:box-3 px:6 bg:red-500 hover@bg:red-600 text:white round:3 fw:500">Kaydet</button>
      </div>
    </UiDialog>
    <!--  -->
    <header class="panelHeader bg:slate-800 text:white">
      <div class="container-hd">
        <div class="bd:l1 bd:r1 bd:slate-500">
          <!--  -->
          <div class="bd:b1 bd:slate-600 mb:0">
            <div class="flex ai:center gap:2 ms:2">
              <LogoAmazon class="size:box-2" />
              <div>
                <h1 class="text:white fs:1h fw:600">Amazon Kampanje</h1>
                <p class="text:slate-400 fs:h">Çeçenistan mücahitleri</p>
              </div>
              <!-- geo -->

              <div class="ms:auto">
                <div class="flex ai:center gap:2">
                  <PartGeoip />
                  <!-- user -->
                  <div class="user flex ai:center gap:1h bg:slate-700 px:2 py:1h cursor:pointer"
                    @click="userActions.updatePass">
                    <div class="size:box-2h flex ai:center jc:center bg:slate-600 round:circle fs:2 text:slate-200">A
                    </div>
                    <div class="hide md@show">
                      <p class="fw:500 lh:1">@admin</p>
                      <p class="lh:1 fs:h text:slate-300">admin@mail.com</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <!--  -->
          <nav>
            <ul class="pages flex gap:h">
              <li v-for="(item, index) in menuItems" :key="index">
                <NuxtLink :to="item.to" class="link flex ai:center gap:2 px:3 h:box-3 text:slate-400"
                  :target="item.external ? '_blank' : undefined">
                  <Icon :icon="item.icon" width="24" height="24" />
                  <span>{{ item.label }}</span>
                </NuxtLink>
              </li>
              <!-- logout -->
              <li class="ms:auto">
                <button @click="userActions.logout" class="link flex ai:center gap:2 px:3 h:box-3 text:slate-400">
                  <Icon icon="mdi-light:logout" width="24" height="24" />
                  <span>Çıkış</span>
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </header>
    <!--  -->
    <div class="content container-hd">
      <div class="bd:l1 bd:r1 bd:gray-300 h:100">
        <slot />
        <footer class="my:12"></footer>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.panelHeader {
  position: sticky;
  top: 0;

  ul.pages {
    position: relative;
    overflow: auto;
    flex-wrap: nowrap;

    li {
      .link {
        white-space: nowrap;

        &:hover,
        &.router-link-active {
          background-color: var(--sym-slate-700);
          color: white;
          //border-bottom: 4px solid var(--sym-slate-400);
        }
      }
    }
  }
}

.content {
  min-height: 100vh;
  display: flex;
  flex-direction: column;

  >* {
    flex: 1;
  }
}
</style>
