<script setup lang="ts">
import { Icon } from "@iconify/vue";
import { PopoverArrow, PopoverClose, PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger, type PopoverContentProps } from "reka-ui";

interface Props {
  /**
   * The side of the trigger where the popover will appear
   * @default 'bottom'
   */
  side?: PopoverContentProps["side"];
  /**
   * The distance in pixels from the trigger
   * @default 5
   */
  sideOffset?: number;
  /**
   * Whether to show the arrow
   * @default true
   */
  showArrow?: boolean;
  /**
   * Whether to show the close button
   * @default true
   */
  showClose?: boolean;
  /**
   * The width of the popover content
   * @default '260px'
   */
  width?: string;
}

const props = withDefaults(defineProps<Props>(), {
  side: "bottom",
  sideOffset: 5,
  showArrow: true,
  showClose: true,
  width: "260px",
  triggerIcon: "radix-icons:mixer-horizontal",
  triggerSize: 35,
});

const emit = defineEmits<{
  /**
   * Emitted when the popover is opened or closed
   * @param open - Whether the popover is open
   */
  (e: "openChange", open: boolean): void;
}>();
</script>

<template>
  <PopoverRoot @openChange="emit('openChange', $event)">
    <PopoverTrigger>
      <slot name="trigger" />
    </PopoverTrigger>

    <PopoverPortal>
      <PopoverContent :side="side" :side-offset="sideOffset" class="PopoverContent" :style="{ width }">
        <div class="ContentContainer">
          <slot name="content" />
        </div>
        <PopoverClose v-if="showClose" class="PopoverClose" aria-label="Close">
          <slot name="close-icon">
            <Icon icon="radix-icons:cross-2" />
          </slot>
        </PopoverClose>

        <PopoverArrow v-if="showArrow" class="PopoverArrow" />
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>

<style lang="scss">
.PopoverContent {
  border-radius: 4px;
  padding: 20px;
  box-shadow: hsl(206 22% 7% / 35%) 0px 10px 38px -10px, hsl(206 22% 7% / 20%) 0px 10px 20px -15px;
  animation-duration: 400ms;
  animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform, opacity;
  position: relative;
  background: var(--sym-zinc-300);
  &:is(.dark *) {
    background: var(--sym-zinc-800);
  }

  &:focus {
    box-shadow: hsl(206 22% 7% / 35%) 0px 10px 38px -10px, hsl(206 22% 7% / 20%) 0px 10px 20px -15px, 0 0 0 2px var(--grass-7);
  }

  &[data-state="open"][data-side="top"] {
    animation-name: slideDownAndFade;
  }
  &[data-state="open"][data-side="right"] {
    animation-name: slideLeftAndFade;
  }
  &[data-state="open"][data-side="bottom"] {
    animation-name: slideUpAndFade;
  }
  &[data-state="open"][data-side="left"] {
    animation-name: slideRightAndFade;
  }
}

.ContentContainer {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.PopoverArrow {
  fill: var(--sym-zinc-300);
  &:is(.dark *) {
    fill: var(--sym-zinc-800);
  }
}

.PopoverClose {
  font-family: inherit;
  border-radius: 100%;
  height: 25px;
  width: 25px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--grass-11);
  position: absolute;
  top: 5px;
  right: 5px;

  &:hover {
    background-color: var(--grass-4);
  }

  &:focus {
    box-shadow: 0 0 0 2px var(--grass-7);
  }
}

@keyframes slideUpAndFade {
  from {
    opacity: 0;
    transform: translateY(2px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slideRightAndFade {
  from {
    opacity: 0;
    transform: translateX(-2px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes slideDownAndFade {
  from {
    opacity: 0;
    transform: translateY(-2px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slideLeftAndFade {
  from {
    opacity: 0;
    transform: translateX(2px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
</style>
