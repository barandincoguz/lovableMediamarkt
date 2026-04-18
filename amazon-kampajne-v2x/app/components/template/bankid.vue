<script setup>
const props = defineProps({
  logoSpace: {
    type: String,
    default: "8",
  }
})
</script>
<template>
  <div class="bankid-temp bg:purple-150 text:purple-950 round:4h p:10 flex fd:col gap:1rem">
    <header :class="`flex jc:center h:box-${logoSpace}`">
      <div>
        <LogoBankid />
      </div>
    </header>
    <div class="content">
      <slot />
    </div>
    <footer>
      <slot name="footer" />
    </footer>
  </div>
</template>
<style lang="scss" scoped>
.bankid-temp {
  width: 450px;

  @media (max-width:640px) {
    position: fixed;
    width: 100%;
    height: 100%;
    border-radius: inherit;
    overflow-y: scroll;

  }
}
</style>