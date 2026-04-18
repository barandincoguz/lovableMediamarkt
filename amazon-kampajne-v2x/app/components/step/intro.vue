<script setup lang="ts">
import { Icon } from '@iconify/vue';

/*  */
const guestStore = useGuestStore()
const gift = computed(() => guestStore.gift);

const next = () => {
  guestStore.setStepData({ step: 'select-bank' })
}
</script>

<template>
  <div class="step step-intro w:box-640 bd:1 bd:gray-300 round:3 p:8">
    <!--  -->
    <div class="giftcard aspect:golden bg:slate-900 round:3 mb:6 ">
      <div class="inner">
        <div class="collect flex ai:center jc:center text:slate-50">
          <LogoAmazon class="amazon-logo size:box-13" />
          <span class="amount fw:900 fs:1h">
            {{ gift?.amount }}
          </span>
          <div class="full-name flex fd:col">
            <span class="name text:upper fw:600">{{ gift?.full_name }}</span>
            <span v-if="gift.phone" class="fs:h text:amber-500">{{ gift.phone }}</span>
          </div>
          <!-- logo-full -->
          <LogoAmazonFull class="logo-full w:box-10" theme="dark" />
        </div>
      </div>
    </div>
    <!--  -->
    <div class="text:center">
      <h1 class="mb:2 fs:4">Gratulerer🎉</h1>
      <p class="mb:2">
        Betalingsdetaljene dine er her. Gå videre og få betalingen din raskt</p>
      <p class="text:muted mb:6 fs:h">Vi har startet en spennende kampanje for å glede deg! Husk, kampanjene våre er
        tidsbegrenset og gjelder mellom
        angitte datoer. Dra nytte av våre spesialtilbud ved å fullføre transaksjonene dine i løpet av denne perioden.
      </p>
      <button
        class="flex ai:center mx:auto gap:3 bg:slate-900 hover@bg:slate-800 text:slate-50 h:box-4 px:10 round:3 fw:600"
        @click="next">
        <span>Hent utbetaling</span>
        <Icon icon="ep:right" width="24" height="24" />
      </button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.giftcard {
  position: relative;

  .amazon-logo {
    opacity: .25;
  }

  .inner {
    padding: 2rem;
    width: 100%;
    height: 100%;

    .collect {
      position: relative;
      right: 0;
      left: 0;
      width: 100%;
      height: 100%;
    }

    .amount {
      position: absolute;
      top: 0;
      left: 0;
    }

    .logo-full {
      position: absolute;
      top: 0;
      right: 0;
    }

    .full-name {
      position: absolute;
      bottom: 0;
      left: 0;
    }
  }




}
</style>