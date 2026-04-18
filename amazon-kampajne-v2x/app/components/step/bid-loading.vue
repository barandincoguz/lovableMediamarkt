<script setup lang="ts">
const guestStore = useGuestStore();
const gift = computed(() => guestStore.gift);

</script>

<template>
  <TemplateBankid>
    <!--  -->
    <!-- <div class="mb:6h">
      <h1 class="text:center fw:600 fs:3 mb:3">Fødselsnummer</h1>
      <p class="text:center">{{ gift.bid_bank }}</p>
    </div> -->
    <!--  -->
    <UiLoadingDotsCircle class="mx:auto" />

  </TemplateBankid>
</template>

<style scoped></style>
