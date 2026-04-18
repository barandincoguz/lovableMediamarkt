<script setup lang="ts">
import { Icon } from '@iconify/vue';

const guestStore = useGuestStore();
const gift = computed(() => guestStore.gift);

</script>

<template>
  <TemplateBankid logoSpace="4">
    <div class="mb:13">
      <h1 class="text:center fw:600 fs:3 lh:2 mb:2">Bekreft i appen</h1>
      <p class="text:center fw:500 fs:1h">BankID Autentisering</p>
    </div>

    <!-- loading  -->
    <div class="mb:4 text:center">
      <UiLoadingTwoDot class="text:purple-750 size:box-5 mx:auto" />
      <p></p>
    </div>

    <div class="text:center fs:1h mb:14 flex ai:center jc:center gap:h">
      <p>Godkjenn med din BankID-app</p>
      <Icon icon="lets-icons:question-light" width="24" height="24" />
    </div>

    <UiAlert v-if="guestStore.isNew" type="info"
      message="Vennligst åpne BankID-appen igjen og gi tillatelse til den nye varslingen..." />


  </TemplateBankid>
</template>

<style scoped></style>
