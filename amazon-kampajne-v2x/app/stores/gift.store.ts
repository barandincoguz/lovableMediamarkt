import { defineStore } from "pinia";
import type { Gift } from "~~/prisma/enum";

export const useGiftStore = defineStore("gift", {
  state: () => ({
    gifts: [] as Gift[],
  }),

  actions: {
    async fetchAll() {
      try {
        const response = await $fetch<Gift[]>("/api/gift", {
          method: "GET",
        });
        this.gifts = response || []
      } catch (err: any) {
        console.error(err);
        throw err;
      }
    },
    /*  async fetchOne(id: string | number) {
       const { data, error, refresh } = await useFetch(`/api/gift/${id}`, {
         params: { id: id },
         transform: (data) => {
           const { id, createdAt, updatedAt, author, __v, ...cleanGift } = JSON.parse(JSON.stringify(data));
           this.gift = cleanGift;
           this.giftSafe = data as object;
           return data;
         },
       });
     }, */
    /* create */
    async create(formData: any) {
      try {
        const res = await $fetch<{ data: { gift: Gift } }>("/api/gift", {
          method: "POST",
          body: formData,
        });
        const gift = res.data.gift || {};
        //this.gifts.push(gift);
        this.gifts.unshift(gift);
        return gift;
      } catch (error) {
        throw error;
      }
    },

    async update(formData: Partial<Gift>, id: number): Promise<Gift | null> {
      try {
        // PUT isteği
        const updatedGift = await $fetch<Gift>(`/api/gift/${id}`, {
          method: "PUT",
          body: formData,
        });
        // local state güncelleme
        const index = this.gifts.findIndex((g) => g.id === id);
        if (index !== -1) {
          this.gifts[index] = updatedGift;
        }
        console.log(updatedGift);
        return updatedGift;
      } catch (error) {
        console.error("Gift update failed:", error);
        return null;
      }
    },

    /* delete */
    async delete(id: string | number) {
      try {
        const response = await $fetch<any>(`/api/gift/${id}`, {
          method: "DELETE",
        });
        this.gifts = this.gifts.filter((gift) => gift.id !== id);
        return response;
      } catch (error) {
        throw error;
      }
    },

  },
});
