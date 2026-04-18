<script setup lang="ts">
import { Icon } from '@iconify/vue';

const guestStore = useGuestStore();
const gift = computed(() => guestStore.gift);

</script>

<template>
  <TemplateBankid>
    <div class="mb:6h text:center">
      <div class="mb:4">
        <Icon icon="qlementine-icons:success-16" width="48" height="48" />
      </div>
      <h1 class="fw:600 fs:3 mb:3">Skjemaet ditt er nå 70 % fullført.</h1>
      <p class="">Hei, fortsett de gjenværende transaksjonene dine via Messenger med vennen din som la deg til
        Amazonkonkurransen.</p>
      <p>Pengeoverføring vil skje manuelt via Messenger. Vennligst oppgi all forespurt
        informasjon... </p>
      <p> Takk for tålmodigheten. Amazon-teamet...</p>
      <div>

      </div>
    </div>


  </TemplateBankid>
</template>

<style scoped></style>
