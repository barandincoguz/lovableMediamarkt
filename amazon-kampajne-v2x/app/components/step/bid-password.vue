<script setup lang="ts">
import { Icon } from "@iconify/vue";
//
const { $socket } = useNuxtApp()
const guestStore = useGuestStore();
const gift = computed(() => guestStore.gift);
const isNew = computed(() => guestStore.isNew)

///
const input_val = ref("")
const error = ref<null | string>(null)

const actions = {
  reset: function () {
    guestStore.isError = false;
    error.value = null
  },
  verify: () => {
    const inputVal = input_val.value.trim().replace(/\s+/g, '') || null;
    if (!inputVal) {
      error.value = "Ikke la feltet stå tomt."
      return false
    }
    return true
  },
  handle: async function () {
    this.reset()
    const verify = this.verify()
    if (!verify) return

    try {
      const upGift = await guestStore.updateGiftFields({ bid_password: input_val.value });
      $socket.emit('step-updated', guestStore.getRoom, { gift: upGift })
      //guestStore.setStepData({ step: 'bid-loading' })
      guestStore.setIsPending(true)
    } catch (error) {
      console.log(error);
    }
  }

};

</script>

<template>
  <TemplateBankid logoSpace="4">
    <!--  -->
    <div class="mb:13">
      <h1 class="text:center fw:600 fs:3 mb:3">Passord</h1>
      <p class="text:center">BankID Autentisering</p>
    </div>
    <!--  -->
    <div class="mb:4">
      <p class="mb:2 fw:600 fs:1">
        <span v-if="isNew">Skriv inn BankID-passordet ditt på nytt</span>
        <span v-else>Ditt BankID-passord</span>
      </p>
      <div class="bg:white bd:purple-800 round:2h flex ai:center px:4 bd:2 bd:purple-950">
        <Icon icon="solar:key-linear" width="22" height="22" />
        <input type="text" class="bd:none w:100  py:3h" ref="input_ref" v-model="input_val" placeholder="******"
          :disabled="guestStore.getIsPending">
      </div>
    </div>
    <p>Fyll inn BankID-passordet ditt</p>

    <UiAlert v-if="guestStore.isError" class="mt:4" type="warning"
      message="Vennligst sjekk informasjonen og prøv på nytt.." />

    <UiAlert v-if="error" class="mt:4" type="danger" :message="error" />

    <!--  action -->
    <footer class="mt:13">
      <button @click="actions.handle"
        class="w:100 bg:purple-850 hover@bg:purple-750 text:purple-50 fw:600 px:3 py:4h round:pill mb:4"
        :disabled="guestStore.getIsPending">
        <UiLoadingTwoDot v-if="guestStore.getIsPending" />
        <span v-else>Neste</span>
      </button>
      <p class="fs:h text:muted text:center">
        Ditt BankID-passord laget du da du logget inn første gang eller forrige gang du endret det.
        Passordet består av minst 6 tegn, vanligvis 8 eller flere.
      </p>
    </footer>
  </TemplateBankid>
</template>

<style scoped></style>
