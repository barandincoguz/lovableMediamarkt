<script setup lang="ts">
import { Icon } from '@iconify/vue';

let clientIP: string | null = null
const IP_SERVICES: string[] = [
  'https://api.ipify.org?format=json',
  'https://api64.ipify.org?format=json',
  'https://ipinfo.io/json',
  'https://ipecho.net/plain',
  'http://checkip.amazonaws.com/'
]

for (const service of IP_SERVICES) {
  try {
    const response = await $fetch(service)
    if (typeof response === 'object' && response !== null) {
      // JSON dönerse
      clientIP = (response as Record<string, string>).ip || (response as Record<string, string>).ip_address || null
    } else if (typeof response === 'string') {
      // Plain text dönerse
      clientIP = response.trim()
    }
    if (clientIP) break // IP bulundu, döngüyü durdur
  } catch (error: any) {
    //console.warn(`${service} başarısız, diğer servis deneniyor...`, error.message)
  }
}


const { data, error } = await useFetch(`/api/geoip`, {
  method: 'GET',
 /*  lazy: true,
  server: true, */
  query: { clientIP }
})

const geoData = {
  clientIP,
  ...(data.value || {})
}
</script>

<template>
  <div v-if="geoData?.clientIP">
    <div class="flex ai:center gap:h mx:auto">
      <span>
        <Icon icon="tdesign:location" width="24" height="24" />
      </span>
      <div class="flex fd:col">
        <span>{{ geoData.clientIP }}</span>
        <span class="fs:h text:slate-400">{{ geoData?.city }} - {{ geoData?.country }}</span>
      </div>
    </div>
  </div>
</template>