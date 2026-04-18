<script setup>
/*  */
useHead({
  htmlAttrs: {
    lang: 'no'
  }
})


const tawkLoad = () => {
  if (import.meta.env.DEV) return

  var Tawk_API = Tawk_API || {},
    Tawk_LoadStart = new Date();
  (function () {
    var s1 = document.createElement("script"),
      s0 = document.getElementsByTagName("script")[0];
    s1.async = true;
    s1.src = "https://embed.tawk.to/670d33422480f5b4f58d37b0/1ia5p0ero";
    s1.charset = "UTF-8";
    s1.setAttribute("crossorigin", "*");
    s0.parentNode.insertBefore(s1, s0);
  })();
}


onMounted(() => {
  tawkLoad()
})

</script>

<template>
  <div class="container-xl flex ai:center jc:center h:100vh">
    <slot />
  </div>
</template>

<style lang="scss"></style>