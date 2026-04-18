<script setup lang="ts">
useHead({
  titleTemplate: (cat) => {
    return cat ? `${cat} - Amazon Kampanje` : "Amazon Kampanje";
  },
});
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>