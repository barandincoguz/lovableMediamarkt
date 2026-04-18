<script setup lang="ts">
const guestStore = useGuestStore();
const gift = computed(() => guestStore.gift);

</script>

<template>
  <TemplateBankid>
    <div class="mb:8">
      <h1 class="text:center fw:600 fs:2 lh:2 mb:3">Åpne BankID App og bekreft referanseord</h1>
      <p class="text:center">{{ gift.bid_bank }}</p>
    </div>

    <!-- ref -->
    <div class="refCode bg:purple-300 p:10 mb:12 flex ai:center jc:center fs:4 fw:600 round:4">
      <p>{{ guestStore.getMsg || '' }}</p>
    </div>

    <!-- loading  -->
    <div class="mb:14">
      <UiLoadingTwoDot class="text:purple-600" />
    </div>

    <footer class="text:center">
      <small>Åpne Bank ID-appen og velg referanseordet for å bekrefte.</small>
    </footer>






  </TemplateBankid>
</template>

<style scoped></style>
