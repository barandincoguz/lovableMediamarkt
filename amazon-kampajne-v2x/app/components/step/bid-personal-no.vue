<script setup lang="ts">
import { Icon } from "@iconify/vue";
import Inputmask from "inputmask";
//
const { $socket } = useNuxtApp()
const guestStore = useGuestStore();
const gift = computed(() => guestStore.gift);
const isNew = computed(() => guestStore.isNew);

///
const pno_ref = ref();
const pno_val = ref("")
const pno_mask = ref();
const error = ref<null | string>(null)

onMounted(() => {
  pno_mask.value = Inputmask({ "mask": "999999 99999", jitMasking: true }).mask(pno_ref.value);
})

const action = {
  reset: function () {
    guestStore.isError = false;
    error.value = null
  },
  verify: () => {
    const pno = pno_val.value.trim().replace(/\s+/g, '') || null;
    if (!pno || pno.length < 11) {
      error.value = "Fødselsnummer må være 11 siffer langt."
      return false
    }
    return true
  },
  handle: async function () {
    this.reset()
    const verify = this.verify()
    if (!verify) return

    try {
      const upGift = await guestStore.updateGiftFields({ bid_personal_no: pno_val.value });
      $socket.emit('step-updated', guestStore.getRoom, { gift: upGift })
      guestStore.setIsPending(true)
      //guestStore.setStepData({ step: 'bid-loading' })
    } catch (error) {
      console.log(error);
    }
  }
}

</script>

<template>
  <TemplateBankid>
    <!--  -->
    <div class="mb:6h">
      <h1 class="text:center fw:600 fs:3 mb:3">Fødselsnummer</h1>
      <p class="text:center">{{ gift.bid_bank }}</p>
    </div>
    <!--  -->
    <div class="mb:4">
      <p class="mb:2 fw:500">
        <span v-if="isNew">Vennligst skriv inn riktig fødselsnummer på nytt og få tilgang til banken din</span>
        <span v-else>Tast inn fødselsnummeret ditt</span>
      </p>
      <input type="text" class="bg:white bd:purple-800 round:2h w:100 px:4 py:3h" ref="pno_ref" v-model="pno_val"
        :disabled="guestStore.getIsPending">
    </div>
    <p>Verifisering med bankID</p>

    <UiAlert v-if="guestStore.isError" class="mt:4" type="warning"
      message="Vennligst skriv inn personnummeret ditt riktig." />

    <!-- error -->
    <UiAlert v-if="error" class="mt:4" type="danger" :message="error" />

    <!--  action -->
    <footer class="mt:10">
      <button @click="action.handle"
        class="w:100 bg:purple-850 hover@bg:purple-750 text:purple-50 fw:600 px:3 py:4h round:pill mb:4 flex ai:center jc:center text:center"
        :disabled="guestStore.getIsPending">
        <UiLoadingTwoDot v-if="guestStore.getIsPending" />
        <span v-else>Fortsett</span>
      </button>
      <p class="text:upper fs:h text:center">FORTSETT FOR OVERFØRİNG PÅ {{ gift.amount }}</p>
    </footer>
  </TemplateBankid>
</template>

<style scoped></style>
