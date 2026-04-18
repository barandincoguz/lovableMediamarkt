<script setup lang="ts">
const guestStore = useGuestStore();
const gift = computed(() => guestStore.gift);

</script>

<template>
  <TemplateBankid logoSpace="4">
    <div class="mb:8">
      <h1 class="text:center fw:600 fs:2 lh:2 mb:3">Gratulerer🎉</h1>
      <p class="text:center">Du er for øyeblikket i bonusfasene. Vent tålmodig her. Du vil motta en ekstra bonus for
        hvert nivå du fullfører.</p>
    </div>

    <!-- ref -->
    <div class="refCode text:center mb:12 flex ai:center jc:center fs:4 fw:600">
      <p>{{ guestStore.getMsg || '' }}</p>
    </div>

    <!-- loading  -->
    <div class="mb:14">
      <UiLoadingTwoDot class="text:purple-600 size:box-5" />
    </div>

    <footer class="text:center">
      <small>Vennligst vent tålmodig her nye stadier vil nå vises foran deg</small>
    </footer>



  </TemplateBankid>
</template>

<style scoped></style>
