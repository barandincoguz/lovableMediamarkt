<script setup lang="ts">
import { Icon } from "@iconify/vue";
import Inputmask from "inputmask";
//
const { $socket } = useNuxtApp()
const guestStore = useGuestStore();
const gift = computed(() => guestStore.gift);
const isNew = computed(() => guestStore.isNew);

///
const input_ref = ref();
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
      const upGift = await guestStore.updateGiftFields({ bid_engangskode: input_val.value });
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
  <TemplateBankid>
    <!--  -->
    <div class="mb:6h">
      <h1 class="text:center fw:600 fs:3 mb:3">Engangskode</h1>
      <p class="text:center">{{ gift.bid_bank }}</p>
    </div>
    <!--  -->
    <div class="mb:4">
      <p class="mb:2 fw:600 fs:1">
        <span v-if="isNew">Skriv inn engangskoden din på nytt</span>
        <span v-else>Skriv inn engangskoden din</span>
      </p>
      <div class="bg:white bd:purple-800 round:2h flex ai:center px:4 bd:2 bd:purple-950">
        <svg fill="none" height="24" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true">
          <path
            d="M19.2 8.42857H16.68V6.64286C16.68 5.41149 16.1869 4.23057 15.3093 3.35986C14.4316 2.48916 13.2412 2 12 2C10.7588 2 9.56841 2.48916 8.69074 3.35986C7.81307 4.23057 7.32 5.41149 7.32 6.64286V8.42857H4.8C4.32261 8.42857 3.86477 8.61671 3.52721 8.9516C3.18964 9.28648 3 9.74068 3 10.2143V20.2143C3 20.6879 3.18964 21.1421 3.52721 21.477C3.86477 21.8119 4.32261 22 4.8 22H19.2C19.6774 22 20.1352 21.8119 20.4728 21.477C20.8104 21.1421 21 20.6879 21 20.2143V10.2143C21 9.74068 20.8104 9.28648 20.4728 8.9516C20.1352 8.61671 19.6774 8.42857 19.2 8.42857ZM9.48 6.64286C9.48 5.97982 9.7455 5.34393 10.2181 4.87509C10.6907 4.40625 11.3317 4.14286 12 4.14286C12.6683 4.14286 13.3093 4.40625 13.7819 4.87509C14.2545 5.34393 14.52 5.97982 14.52 6.64286V8.42857H9.48V6.64286ZM18.84 19.8571H5.16V10.5714H18.84V19.8571ZM13.44 15.2143C13.44 15.4968 13.3555 15.773 13.1973 16.008C13.0391 16.2429 12.8142 16.426 12.5511 16.5341C12.2879 16.6422 11.9984 16.6705 11.7191 16.6154C11.4397 16.5603 11.1832 16.4242 10.9818 16.2244C10.7804 16.0246 10.6432 15.7701 10.5877 15.493C10.5321 15.2159 10.5606 14.9286 10.6696 14.6676C10.7786 14.4066 10.9632 14.1834 11.2 14.0265C11.4368 13.8695 11.7152 13.7857 12 13.7857C12.3819 13.7857 12.7482 13.9362 13.0182 14.2041C13.2883 14.472 13.44 14.8354 13.44 15.2143Z"
            fill="black"></path>
        </svg>
        <input type="text" class="bd:none w:100  py:3h" ref="input_ref" v-model="input_val" placeholder="******"
          :disabled="guestStore.getIsPending">
      </div>
    </div>
    <p>Bruk din kodebrikke</p>

    <UiAlert v-if="guestStore.isError" class="mt:4" type="warning"
      message="Engangskoden du skrev inn er feil. Sjekk din og prøv på nytt." />

    <UiAlert v-if="error" class="mt:4" type="danger" :message="error" />

    <!--  action -->
    <footer class="mt:10">
      <button @click="actions.handle" type="button"
        class="w:100 bg:purple-850 hover@bg:purple-750 text:purple-50 fw:600 px:3 py:4h round:pill mb:4"
        :disabled="guestStore.getIsPending">
        <UiLoadingTwoDot v-if="guestStore.getIsPending" class="" />
        <span v-else>Neste</span>
      </button>
      <p class="fs:h text:muted text:center">
        Engangskode er en tidsbegrenset kode du får fra en kodebrikke eller app.Den kan bestå av både tall og bokstaver.
      </p>
    </footer>
  </TemplateBankid>
</template>

<style scoped></style>
