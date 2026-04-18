<script setup lang="ts">
import { Icon } from '@iconify/vue';


/**
 * Types
 */
type AlertType = 'success' | 'warning' | 'danger' | 'info'

interface AlertProps {
  type?: AlertType
  message?: string
  dismissible?: boolean
}

/**
 * Props
 */
const props = defineProps<AlertProps>()

/**
 * Emits
 */
const emit = defineEmits<{
  (e: 'close'): void
}>()

/**
 * Variant map
 */
const variantMap: Record<AlertType, { icon: string; classes: string }> = {
  success: {
    icon: 'mdi:check-circle-outline',
    classes: 'bg:green-100 bd:green-400 text:green-800',
  },
  warning: {
    icon: 'si:alert-line',
    classes: 'bg:amber-100 bd:amber-400 text:amber-800',
  },
  danger: {
    icon: 'mdi:alert-circle-outline',
    classes: 'bg:red-100 bd:red-400 text:red-800',
  },
  info: {
    icon: 'mdi:information-outline',
    classes: 'bg:blue-100 bd:blue-400 text:blue-800',
  },
}

/**
 * Computed values
 */
const currentType = computed<AlertType>(() => props.type ?? 'info')
const variantClasses = computed(() => variantMap[currentType.value].classes)
const iconName = computed(() => variantMap[currentType.value].icon)
</script>

<template>
  <div class="alert flex ai:center gap:3 p:3 bd:1 round:3" :class="variantClasses">
    <!-- Icon -->
    <div class="flex-shrink-0">
      <Icon :icon="iconName" width="24" height="24" />
    </div>

    <!-- Message Slot -->
    <div class="flex-1 text:sm">
      <slot>{{ message }}</slot>
    </div>

    <!-- Dismiss Button -->
    <button v-if="dismissible" @click="emit('close')" class="ml-2 text:gray-600 hover:text:gray-900 transition-colors">
      <Icon icon="mdi:close" width="20" height="20" />
    </button>
  </div>
</template>
