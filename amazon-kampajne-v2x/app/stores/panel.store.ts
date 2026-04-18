import { defineStore } from "pinia";
import type { Gift } from "~~/prisma/enum";

export const usePanelStore = defineStore("panel", {
  state: () => ({
    roomsData: [] as any
  }),

  actions: {
    setRoomsData(data: any) {
      this.roomsData = data
    },
    getRoomUserCount(slug: string) {
      const room = this.roomsData.find((r: any) => r.room == `room-${slug}`)
      const clients = room?.clients?.filter((c: any) => c.type !== 'admin') || {}
      return clients.length || 0
    }


  },
});
