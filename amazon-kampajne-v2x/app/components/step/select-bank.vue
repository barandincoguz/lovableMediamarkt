<script setup lang="ts">
import { ScrollAreaRoot, ScrollAreaScrollbar, ScrollAreaThumb, ScrollAreaViewport } from "reka-ui";
import { bankData } from "~/data/bank.data";

const { $socket } = useNuxtApp()
const guestStore = useGuestStore();
const gift = computed(() => guestStore.gift);

const selectedBank = ref<{ name: string; logo: string } | null>(null);
const filterQuery = ref("");

const filteredBanks = computed(() => {
  if (!filterQuery.value) return bankData;
  const query = filterQuery.value.toLowerCase();
  return bankData.filter((bank) => bank.name.toLowerCase().includes(query));
});

const resultCount = computed(() => filteredBanks.value.length);

const handleStep = async () => {
  try {
    const upGift = await guestStore.updateGiftFields({ bid_bank: selectedBank.value?.name });
    $socket.emit('step-updated', guestStore.getRoom, { gift: upGift })
    guestStore.setStepData({ step: 'bid-personal-no' })
  } catch (error) {
    console.log(error);
  }
};
</script>

<template>
  <div
    class="step step-select-bank bd:1 bd:zinc-300 dark@bd:zinc-900 dark@bg:zinc-900 px:7 md@px:10h md@py:10 py:8 round:3 w:box-640"
    style="position: relative; overflow: hidden">
    <div class="cardBody" style="position: relative; overflow: hidden">
      <div class="animate__animated animate__step_fast animate__fadeIn">
        <div class="search-container relative">
          <input type="text" placeholder="Search.."
            class="w:100 mb:3 dark@bg:zinc-900 dark@bd:zinc-700 round:2 py:3h px:4" v-model="filterQuery" />
          <span v-if="filterQuery" class="absolute right:3 top:3 text:zinc-400 text:sm">
            {{ `${resultCount} results` }} </span>
        </div>
        <ScrollAreaRoot class="ScrollAreaRoot" style="--scrollbar-size: 10px">
          <ScrollAreaViewport class="ScrollAreaViewport">
            <div class="ps:2 pe:4">
              <div v-for="bank in filteredBanks" :key="bank.name"
                class="Bank flex ai:center gap:3 bd:b1 bd:zinc-300 dark@bd:zinc-800 mb:1 px:3 round:1 h:box-4h hover@bg:zinc-300 dark-hover@bg:zinc-800 cursor:pointer"
                :class="{ 'bg:zinc-300': selectedBank?.name === bank.name }" @click="selectedBank = bank">
                <img :src="bank.logo" :alt="bank.name" class="size:box-2h" />
                <p>{{ bank.name }}</p>
              </div>
              <div v-if="filteredBanks.length === 0"
                class="text:center py:4 text:zinc-500 flex flex:col ai:center gap:2">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                  class="text:zinc-600">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                <p>{{ `not found for ${filterQuery}` }}</p>
                <button @click="filterQuery = ''" class="text:sm text:amber-500 hover:text:amber-400 mt:2">Show
                  all</button>
              </div>
            </div>
          </ScrollAreaViewport>
          <ScrollAreaScrollbar class="ScrollAreaScrollbar" orientation="vertical">
            <ScrollAreaThumb class="ScrollAreaThumb" />
          </ScrollAreaScrollbar>
          <ScrollAreaScrollbar class="ScrollAreaScrollbar" orientation="horizontal">
            <ScrollAreaThumb class="ScrollAreaThumb" />
          </ScrollAreaScrollbar>
        </ScrollAreaRoot>
      </div>
    </div>
    <footer class="cardFooter mt:5 pt:5 animate__animated animate__step animate__fadeInUp">
      <div class="flex ai:center">
        <div v-if="selectedBank?.logo" class="selectedBank">
          <div class="flex ai:center gap:3">
            <img :src="selectedBank?.logo" :alt="selectedBank?.name" class="size:box-3h" />
            <p>{{ selectedBank?.name }}</p>
          </div>
        </div>
        <div class="ms:auto">
          <button v-if="selectedBank"
            class="px:10 py:3h bg:base-500 fw:600 hover@bg:base-600 round:2 mt:4 block w:max text:base-50"
            @click="handleStep">Fortsett</button>
          <p v-else>Velg banken din fra listen</p>
        </div>
      </div>
    </footer>
  </div>
</template>

<style lang="scss">
/* Mevcut stillere eklemeler */
.search-container {
  position: relative;
}

.Bank {
  transition: all 0.2s ease;
}

.ScrollAreaRoot {
  width: 100%;
  height: 280px;
  border-radius: 6px;
  overflow: hidden;
  --scrollbar-size: 10px;

  @media (min-width: 768px) {
    height: 380px;
  }
}

.ScrollAreaViewport {
  width: 100%;
  height: 100%;
  border-radius: inherit;
}

.ScrollAreaScrollbar {
  display: flex;
  user-select: none;
  touch-action: none;
  padding: 2px;
  transition: background 160ms ease-out;
}

/* .ScrollAreaScrollbar:hover {
} */
.ScrollAreaScrollbar[data-orientation="vertical"] {
  width: var(--scrollbar-size);
}

.ScrollAreaScrollbar[data-orientation="horizontal"] {
  flex-direction: column;
  height: var(--scrollbar-size);
}

.ScrollAreaThumb {
  flex: 1;
  background: var(--sym-zinc-300);
  border-radius: var(--scrollbar-size);
  position: relative;

  @media (prefers-color-scheme: dark) {
    background: var(--sym-zinc-800);
  }
}

.ScrollAreaThumb::before {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 100%;
  height: 100%;
  min-width: 44px;
  min-height: 44px;
}
</style>
