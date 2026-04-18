import { defineStore } from "pinia";
import type { Gift } from "~~/prisma/enum";

export const useGuestStore = defineStore("guest", {
  state: () => ({
    gift: {} as Gift,
    isPending: false,
    isError: false,
    isNew: false,
    isMsg: false,
    error: null as string | null,
    step: "intro" as StepKey,
    msg: null as string | null,
    room: null as string | null,

  }),
  getters: {
    getStep: (state): StepKey => state.step,
    getGift: (state) => state.gift,
    getRoom: (state) => state.room,
    getIsPending: (state) => state.isPending,
    getMsg: (state) => state.msg
  },

  actions: {
    ///
    initializeStep() {
      const stepCookie = useCookie<StepKey>('currentStep', {
        default: () => 'intro',
        maxAge: 60 * 60 * 24 * 30,
      })
      this.step = stepCookie.value
    },

    setStepData({ step = 'intro', isError = false, isNew = false, isMsg = false, msg = null }: { step: StepKey, isError?: boolean, isNew?: boolean, isMsg?: boolean, msg?: string | null }) {
      this.isError = isError
      this.isNew = isNew
      this.isMsg = isMsg
      this.msg = msg
      this.step = step
      const stepCookie = useCookie<StepKey>('currentStep', {
        maxAge: 60 * 60 * 24 * 30,
      })
      stepCookie.value = step
    },

    resetStep() {
      this.isPending = false
      this.isError = false
      this.isMsg = false
      this.isNew = false
      this.error = null
      this.msg = null
    },

    setRoom(room: string) { this.room = room },
    setIsPending(status: boolean) { this.isPending = status },
    ///
    async fetchGift(slug: string) {
      this.isPending = true;
      this.error = null;

      try {
        const data = await $fetch<Gift>(`/api/guest/gift/${slug}`, {
          method: "GET",
          params: { slug },
        });

        if (data) {
          this.gift = data;
          return data;
        }

        throw new Error("No data received");
      } catch (err: any) {
        console.error("Fetch gift error:", err);
        this.error = err.message || "An unknown error occurred";
        throw err;
      } finally {
        this.isPending = false;
      }
    },

    clearGiftField(fieldKey: keyof Gift) {
      //@ts-expect-error
      this.gift[fieldKey] = null
    },

    async updateGiftFields(fields: Partial<Gift>) {
      /* this.gift = { ...this.gift, ...fields }; */
      /* const { id, createdAt, updatedAt, ...giftData } = this.gift */
      try {
        const gift = await $fetch<Gift>(`/api/guest/gift/${this.gift.slug}`, {
          method: "PUT",
          body: fields,
        });
        this.gift = gift
        return gift;
      } catch (error) {
        throw error;
      }
    }
  },
});
