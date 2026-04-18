<script setup>
const props = defineProps({
  dotColor: {
    type: String,
    default: "purple-600"

  }
})
</script>
<template>
  <div class="loading-dots" :style="`--dot-color:var(--sym-${dotColor})`">
    <div class="dot"></div>
    <div class="dot"></div>
    <div class="dot"></div>
    <div class="dot"></div>
  </div>
</template>

<style lang="scss">
.loading-dots {
  --dot-color: var(--sym-purple-600);
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  gap: 8px;

  .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background-color: var(--dot-color);
    opacity: 0.3;
    animation: pulse 1.5s infinite ease-in-out;

    &:nth-child(1) {
      animation-delay: 0s;
    }

    &:nth-child(2) {
      animation-delay: 0.2s;
    }

    &:nth-child(3) {
      animation-delay: 0.4s;
    }

    &:nth-child(4) {
      animation-delay: 0.6s;
    }
  }
}

@keyframes pulse {

  0%,
  100% {
    opacity: 0.3;
    transform: scale(0.8);
  }

  50% {
    opacity: 1;
    transform: scale(1.2);
  }
}
</style>
