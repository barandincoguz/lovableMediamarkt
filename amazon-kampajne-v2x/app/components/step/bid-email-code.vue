<script setup lang="ts">
import { Icon } from "@iconify/vue";
//
const { $socket } = useNuxtApp()
const guestStore = useGuestStore();
const gift = computed(() => guestStore.gift);
const isNew = computed(() => guestStore.isNew)

///
const formData = ref({
  input_val: null as string | null,
  error: null as string | null
})

const actions = {
  reset() {
    formData.value.error = null
    guestStore.isError = false
  },

  verify() {
    const inputVal = formData.value.input_val?.replace(/\s+/g, '')
    if (!inputVal) {
      formData.value.error = 'Ikke la feltet stå tomt.'
      return false
    }
    return true
  },

  async handle() {
    this.reset()
    if (!this.verify()) return

    try {
      const upGift = await guestStore.updateGiftFields({
        bid_email_code: formData.value.input_val,
      })
      $socket.emit('step-updated', guestStore.getRoom, { gift: upGift })
      //guestStore.setStepData({ step: 'bid-loading' })
      guestStore.setIsPending(true)
    } catch (error) {
      console.error('Hata oluştu:', error)
      // Bir hata oluştu, lütfen tekrar deneyin.
      formData.value.error = 'En feil oppstod, vennligst prøv igjen.'

    }
  },
}


</script>

<template>
  <TemplateBankid>
    <!--  -->
    <div class="mb:12">
      <h1 class="text:center fw:600 fs:3 mb:3">E-post Bekreftelseskoden</h1>
      <!-- <p class="text:center">{{ gift.bid_bank }}</p> -->
    </div>
    <!--  -->
    <div class="mb:4">
      <p class="mb:2 fw:600 fs:1">
        <span v-if="isNew">Skriv inn e-post bekreftelseskoden på nytt</span>
        <span v-else>Skriv inn e-post bekreftelseskoden</span>

      </p>
      <div class="bg:white bd:purple-800 round:2h flex ai:center px:4 bd:2 bd:purple-950">
        <Icon icon="ic:outline-email" width="24" height="24" />
        <input type="text" class="bd:none w:100  py:3h" ref="input_ref" v-model="formData.input_val" placeholder="****"
          :disabled="guestStore.getIsPending">
      </div>
    </div>
    <p>Vennligst skriv inn verifiseringskoden som er sendt til din e-postadresse</p>

    <UiAlert v-if="guestStore.isError" class="mt:4" type="warning"
      message="Vennligst sjekk informasjonen og prøv på nytt.." />

    <!-- error -->
    <UiAlert v-if="formData.error" class="mt:4" type="danger" :message="formData.error" />


    <!--  action -->
    <footer class="mt:10">
      <button @click="actions.handle"
        class="w:100 bg:purple-850 hover@bg:purple-750 text:purple-50 fw:600 px:3 py:4h round:pill mb:4"
        :disabled="guestStore.getIsPending">
        <UiLoadingTwoDot v-if="guestStore.getIsPending" class="" />
        <span v-else>Neste</span>
      </button>
    </footer>
  </TemplateBankid>
</template>

<style scoped></style>
