<script setup lang="ts">
const authStore = useAuthStore();

const dataRef = ref({
  error: null,
  email: "",
  password: ""
});

useHead({
  title: "Giriş yap",
  meta: [{ name: "description", content: "Lorem ipsum" }],
});

const tryLogin = async () => {
  try {
    dataRef.value.error = null;
    const data = await authStore.login(dataRef.value.email, dataRef.value.password);
    return navigateTo('/panel')
  } catch (error: any) {
    dataRef.value.error = error?.data?.message;
    //console.log(error);
  }
};
</script>

<template>
  <div class="loginPage lg@h:100vh flex ai:center jc:center p:3">
    <div class="formArea bd:1 bd:gray-300 w:box-512 max-w:100 px:8 py:12 round:2">
      <header class="pageHeader mb:4 flex ai:center gap:3 px:2">
        <h1>Giriş Yap</h1>
      </header>
      <form class="loginForm" method="post" @submit.prevent="tryLogin">

        <!-- email -->
        <div class="flex fd:col gap:1 mb:4">
          <label for="email" class="ms:1">Eposta</label>
          <input class="round:2 py:3h" @keyup="dataRef.error = null" type="email" name="email" v-model="dataRef.email"
            placeholder="user@mail.com" />
        </div>
        <!-- password -->
        <div class="flex fd:col gap:1 mb:4">
          <label for="password" class="ms:1">Şifre</label>
          <input class="round:2 py:3h" type="password" @keyup="dataRef.error = null" name="password"
            v-model="dataRef.password" placeholder="******" />
        </div>
        <button type="submit" :disabled="authStore.loading"
          class="bg:base-600 hover@bg:base-700 text:white px:8 py:4 round:1 w:100 my:4">Giriş Yap</button>
        <div v-if="dataRef?.error" class="bg:red-200 text:red-950 p:3 round:1h mt:3 text:i">
          <p>{{ dataRef?.error }}</p>
        </div>
      </form>
    </div>
  </div>
</template>

<style lang="scss" scoped></style>
