import { defineStore } from "pinia";
import type { User } from "~~/prisma/enum";

export const useAuthStore = defineStore("auth", {
  state: () => ({
    user: null as User | null,
    loading: false,
    error: null as string | null,
  }),

  actions: {
    /**
     * Kullanıcı giriş yapar
     */
    async login(email: string, password: string) {
      this.loading = true;
      this.error = null;

      try {
        const user = await $fetch<User>("/api/auth/login", {
          method: "POST",
          body: { email, password },
          credentials: "include", // cookie gönderimi için
        });

        this.user = user;
        return user;
      } catch (err: any) {
        this.error = err?.data?.statusMessage || "Login failed";
        throw err;
      } finally {
        this.loading = false;
      }
    },

    /**
     * SSR veya Client tarafında kullanıcıyı kontrol eder
     */
    async checkUser() {
      try {
        const { data, error } = await useFetch<{ user: User }>("/api/auth/check", {
          method: "GET",
          credentials: "include",
          server: true, // SSR için
          key: "session",
        });

        if (error.value) {
          throw createError({
            statusCode: error.value.statusCode || 500,
            statusMessage: error.value.statusMessage || "Session check failed",
          });
        }

        if (data.value?.user) {
          this.user = data.value.user;
          return data.value.user;
        }

        throw createError({
          statusCode: 401,
          statusMessage: "No session data received",
        });
      } catch (err) {
        return null
      }
    },

    /**
     * Çıkış işlemi
     */
    async logout() {
      this.loading = true;
      this.error = null;
      try {
        await $fetch("/api/auth/logout", {
          method: "POST",
          credentials: "include",
        });

        this.user = null;
      } catch (err: any) {
        this.error = err?.data?.statusMessage || "Logout failed";
        console.error("Logout failed:", err);
      } finally {
        this.loading = false;
      }
    },
  },
});
