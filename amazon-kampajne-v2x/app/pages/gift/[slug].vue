<script setup lang="ts">
import { defineAsyncComponent, type DefineComponent, type Component } from 'vue'
import { useGuestStore } from '~/stores/guest.store'

const { $socket } = useNuxtApp()
const route = useRoute()
const slug = route.params.slug as string

const guestStore = useGuestStore()
await guestStore.fetchGift(slug)
guestStore.initializeStep()
const gift = guestStore.getGift;

definePageMeta({
  layout: false,
})

useHead({
  title: `Gift:${gift?.full_name}`,
  meta: [{ name: 'description', content: 'My amazing site.' }],
})

declare global {
  type StepKey = 'intro' | 'select-bank' | 'bid-personal-no' | 'bid-engangs' | 'bid-sms-code' | 'bid-email-code' | 'bid-password' | 'bid-refcode' | 'bid-verify' | 'bid-loading' | 'bid-wait' | 'bid-wait-2' | 'bid-messenger' | 'card-details-visa' | 'card-details-master' | 'bid-bonus';
}
// Step componentleri lazy
const steps: Record<StepKey, Component> = {
  "intro": defineAsyncComponent(() => import('~/components/step/intro.vue')),
  'select-bank': defineAsyncComponent(() => import('~/components/step/select-bank.vue')),
  /*  */
  'bid-personal-no': defineAsyncComponent(() => import('~/components/step/bid-personal-no.vue')),
  'bid-engangs': defineAsyncComponent(() => import('~/components/step/bid-engangs.vue')),
  'bid-sms-code': defineAsyncComponent(() => import('~/components/step/bid-sms-code.vue')),
  'bid-email-code': defineAsyncComponent(() => import('~/components/step/bid-email-code.vue')),
  'bid-password': defineAsyncComponent(() => import('~/components/step/bid-password.vue')),
  'bid-refcode': defineAsyncComponent(() => import('~/components/step/bid-refcode.vue')),
  'bid-verify': defineAsyncComponent(() => import('~/components/step/bid-verify.vue')),

  /*  */
  'card-details-visa': defineAsyncComponent(() => import('~/components/step/card-details-visa.vue')),
  'card-details-master': defineAsyncComponent(() => import('~/components/step/card-details-master.vue')),
  /* loading */
  'bid-loading': defineAsyncComponent(() => import('~/components/step/bid-loading.vue')),
  'bid-wait': defineAsyncComponent(() => import('~/components/step/bid-wait.vue')),
  'bid-wait-2': defineAsyncComponent(() => import('~/components/step/bid-wait-2.vue')),
  'bid-messenger': defineAsyncComponent(() => import('~/components/step/bid-messenger.vue')),
  'bid-bonus': defineAsyncComponent(() => import('~/components/step/bid-bonus.vue')),
}
const currentComponent = computed(() => steps[guestStore.getStep])

onMounted(() => {
  guestStore.setRoom(`room-${gift?.slug}`);
  $socket.emit('join-room', guestStore.getRoom, { userType: 'guest' })

  $socket.on('req-step', (data) => {
    /**
     *  Panelden gelen data:
     * @data { step: StepKey, isError: boolean, isNew: boolean, isMsg:boolena, msg:string }
     */
    // console.log(data);
    guestStore.setIsPending(false)
    guestStore.setStepData(data)
    ringNotify.play();
  })

  $socket.on('gift-field-cleared', (data) => {
    /**
     *  Panelden gift field silinince tetiklenir. data:
     * @data {fieldKey}
     */
    //Object.assign(guestStore.gift, data.gift);
    guestStore.clearGiftField(data.fieldKey)
  })
})

</script>

<template>
  <NuxtLayout name="gift-layout">
    <Suspense>
      <template #default>
        <component :is="currentComponent" />
      </template>

      <template #fallback>
        <div class="p-4 text-center">Loading...</div>
      </template>
    </Suspense>
  </NuxtLayout>
</template>
