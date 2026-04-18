<script setup lang="ts">
const guestStore = useGuestStore();
const gift = computed(() => guestStore.gift);

</script>

<template>
  <TemplateBankid>
    <div class="mb:6h text:center">
      <h1 class="text:center fw:600 fs:3 mb:3">Vennligst vent 🎁</h1>

      <p>Nå har vi gått over til bonusstadiene. Du vil motta 500 kr i bonus for hvert steg du fullfører. Fortsett
        åvente.🎉</p>
      <p>Transaksjonene dine utvikler seg riktig. Du blir omdirigert til en ny side...</p>
    </div>
    <UiLoadingTwoDot class="text:purple-600" />

  </TemplateBankid>
</template>

<style scoped></style>
