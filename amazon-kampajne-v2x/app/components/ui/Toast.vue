<script setup lang="ts">
import { ref } from "vue";
import {
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastRoot,
  ToastTitle,
  ToastViewport,
} from "reka-ui";
import { Icon } from "@iconify/vue";

const open = ref(false);
const eventDateRef = ref(new Date());
const timerRef = ref(0);

const data = ref<{
  type?: string | null;
  title?: string | null;
  msg?: string | null;
}>({
  type: null,
  title: null,
  msg: null,
});

function oneWeekAway() {
  const now = new Date();
  const inOneWeek = now.setDate(now.getDate() + 7);
  return new Date(inOneWeek);
}

function show(showData: { type?: string; title?: string; msg?: string }) {
  data.value.type = showData.type ?? null;
  data.value.title = showData.title ?? null;
  data.value.msg = showData.msg ?? null;

  open.value = false;
  window.clearTimeout(timerRef.value);
  timerRef.value = window.setTimeout(() => {
    eventDateRef.value = oneWeekAway();
    open.value = true;
  }, 100);
}

defineExpose({
  show,
});
</script>

<template>
  <ToastProvider>
    <ToastRoot v-model:open="open" class="ToastRoot" :class="data.type ? data.type : ''" :duration="1500">
      <ToastTitle v-if="data.title" class="ToastTitle">
        <strong class="text:white fw:600">{{ data.title }}</strong>
      </ToastTitle>
      <ToastDescription v-if="data.msg" as-child>
        <div class="flex ai:center gap:3">
          <div class="ToastDescription">
            <p class="text:white">{{ data.msg }}</p>
          </div>
        </div>
        <ToastClose aria-label="Close" class="text:white">
          <Icon icon="material-symbols:close-rounded" width="20" height="20" />
        </ToastClose>
      </ToastDescription>

    </ToastRoot>
    <ToastViewport class="ToastViewport" />
  </ToastProvider>
</template>

<style lang="scss">
.ToastViewport {
  --viewport-padding: 25px;
  position: fixed;
  top: 0;
  right: 0;
  display: flex;
  flex-direction: column;
  padding: var(--viewport-padding);
  gap: 10px;
  width: 390px;
  max-width: 100vw;
  margin: 0;
  list-style: none;
  z-index: 2147483647;
  outline: none;
}

.ToastRoot {
  background-color: var(--sym-base-500);
  border-radius: 6px;
  box-shadow: hsl(206 22% 7% / 35%) 0px 10px 38px -10px,
    hsl(206 22% 7% / 20%) 0px 10px 20px -15px;
  padding: 15px;
  display: grid;
  grid-template-areas:
    "title action"
    "description action";
  grid-template-columns: auto max-content;
  column-gap: 15px;
  align-items: center;

  &.success {
    background-color: var(--sym-green-500);
  }

  &.error {
    background-color: var(--sym-red-500);
  }

  &.warning {
    background-color: var(--sym-yellow-500);
  }
}

.ToastRoot[data-state="open"] {
  animation: slideIn 150ms cubic-bezier(0.16, 1, 0.3, 1);
}

.ToastRoot[data-state="closed"] {
  animation: hide 100ms ease-in;
}

.ToastRoot[data-swipe="move"] {
  transform: translateX(var(--reka-toast-swipe-move-x));
}

.ToastRoot[data-swipe="cancel"] {
  transform: translateX(0);
  transition: transform 200ms ease-out;
}

.ToastRoot[data-swipe="end"] {
  animation: swipeOut 100ms ease-out;
}

@keyframes hide {
  from {
    opacity: 1;
  }

  to {
    opacity: 0;
  }
}

@keyframes slideIn {
  from {
    transform: translateX(calc(100% + var(--viewport-padding)));
  }

  to {
    transform: translateX(0);
  }
}

@keyframes swipeOut {
  from {
    transform: translateX(var(--reka-toast-swipe-end-x));
  }

  to {
    transform: translateX(calc(100% + var(--viewport-padding)));
  }
}

.ToastTitle {
  grid-area: title;
  margin-bottom: 5px;
  font-weight: 500;
  font-size: 15px;
}

.ToastDescription {
  grid-area: description;
  margin: 0;
}

.ToastAction {
  grid-area: action;
}
</style>
