<script setup>
/* const props = defineProps({
  dotColor: {
    type: String,
    default: "purple-600"

  }
}) */
</script>
<template>
  <div class="spinner flex ai:center jc:center size:box-2 mx:auto">
    <svg viewBox="0 0 31 30" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <circle cx="8.98306" cy="22.0545" r="4.375" />
      <circle cx="22.0169" cy="7.94368" r="4.375" />
    </svg>
  </div>
</template>

<style lang="scss" scoped>
.spinner {
  position: relative;


  svg {
    animation: half-step-rotation ease-out .8s infinite;
  }

}

@keyframes half-step-rotation {
  0% {
    transform: rotate(0deg)
  }

  60% {
    transform: rotate(180deg)
  }

  100% {
    transform: rotate(180deg)
  }
}
</style>
