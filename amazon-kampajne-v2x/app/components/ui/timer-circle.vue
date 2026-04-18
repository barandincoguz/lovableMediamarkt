<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from "vue";

const props = defineProps({
  time: {
    type: Number,
    default: 3, // dakika
  },
  start: {
    type: Boolean,
    default: false,
  },
  color: {
    type: String,
    default: "#4f70ff",
  },
  bgColor: {
    type: String,
    default: "#222",
  },
});

const emit = defineEmits(["finished"]);

const totalSeconds = ref(props.time * 60);
const remaining = ref(props.time * 60);
let intervalId = null;

const formattedTime = computed(() => {
  const minutes = Math.floor(remaining.value / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (remaining.value % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
});

const radius = 45;
const dashArray = 2 * Math.PI * radius;
const dashOffset = computed(() => {
  return dashArray * (1 - remaining.value / totalSeconds.value);
});

// dışarıdan start prop'u izleniyor
watch(
  () => props.start,
  (newVal) => {
    if (newVal) {
      restartCountdown(); // her start'ta sıfırla ve başlat
    } else {
      clearInterval(intervalId); // start=false olursa durdur
    }
  }
);

// time değişirse güncelle
watch(
  () => props.time,
  (newTime) => {
    totalSeconds.value = newTime * 60;
    remaining.value = newTime * 60;
  }
);

function restartCountdown() {
  clearInterval(intervalId);
  remaining.value = totalSeconds.value;
  intervalId = setInterval(() => {
    if (remaining.value > 0) {
      remaining.value--;
    } else {
      clearInterval(intervalId);
      emit("finished");
    }
  }, 1000);
}

onMounted(() => {
  if (props.start) {
    restartCountdown();
  }
});

onUnmounted(() => {
  clearInterval(intervalId);
});
</script>

<template>
  <div class="timer-container">
    <svg class="circle" viewBox="0 0 100 100">
      <circle class="bg" :stroke="bgColor" cx="50" cy="50" r="45" stroke-width="10" fill="none" />
      <circle class="progress" :stroke="color" :stroke-dasharray="dashArray" :stroke-dashoffset="dashOffset" cx="50" cy="50" r="45" stroke-width="10" fill="none" />
      <text x="50%" y="50%" text-anchor="middle" dy=".3em" class="time-text">
        {{ formattedTime }}
      </text>
    </svg>
  </div>
</template>

<style scoped lang="scss">
.timer-container {
  width: 125px;
  height: 125px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.circle {
  transform: rotate(0deg);
  width: 100%;
  height: 100%;
}

.bg {
  stroke-linecap: round;
  opacity: 0.2;
}

.progress {
  stroke-linecap: round;
  transition: stroke-dashoffset 1s linear;
}

.time-text {
  font-size: 1.1rem;
  font-weight: bold;
  transform: rotate(0deg);

  &:is(.light, .light *) {
    fill: black;
  }
  &:is(.dark, .dark *) {
    fill: white;
  }
}
</style>
