<script setup lang="ts">
import { Icon } from "@iconify/vue";
import { ref, watch } from "vue";
import {
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectPortal,
  SelectRoot,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  SelectViewport,
} from "reka-ui";

interface Option {
  type: string;
  title: string;
}

interface SelectProps {
  modelValue?: Option;
  options: Option[];
  placeholder?: string;
  width?: string;
  triggerClass?: string;
  contentClass?: string;
}

const props = withDefaults(defineProps<SelectProps>(), {
  placeholder: "Seçim yapın...",
  width: "250px",
  triggerClass: "",
  contentClass: "",
});

const emit = defineEmits<{
  (e: "update:modelValue", value: Option): void;
  (e: "onSelect", value: Option): void;
}>();

const selectedValue = ref<Option | undefined>(props.modelValue);

watch(selectedValue, (newValue) => {
  if (newValue) {
    emit("update:modelValue", newValue);
    emit("onSelect", newValue);
  }
});
</script>

<template>
  <SelectRoot v-model="selectedValue">
    <SelectTrigger class="flex ai:center jc:between round:2 px:8 text:h bg:zinc-300 dark@bg:zinc-800 h:box-3" style="width: 160px">
      <SelectValue :placeholder="placeholder" />
      <Icon icon="radix-icons:chevron-down" class="h-3.5 w-3.5" />
    </SelectTrigger>

    <SelectPortal>
      <SelectContent position="popper" :side-offset="5" class="bg:zinc-300 dark@bg:zinc-800 round:1h" :style="{ width: width }">
        <SelectScrollUpButton class="flex ai:center jc:center">
          <Icon icon="radix-icons:chevron-up" />
        </SelectScrollUpButton>

        <SelectViewport class="p:4">
          <SelectGroup>
            <SelectItem v-for="(option, index) in options" :key="index" class="option round:1 flex ai:center relative" style="height: 32px" :value="option">
              <SelectItemText>
                {{ option.title }}
              </SelectItemText>
              <SelectItemIndicator class="flex ai:center jc:center">
                <Icon icon="radix-icons:check" />
              </SelectItemIndicator>
            </SelectItem>
          </SelectGroup>
        </SelectViewport>

        <SelectScrollDownButton class="flex ai:center jc:center bg:white">
          <Icon icon="radix-icons:chevron-down" />
        </SelectScrollDownButton>
      </SelectContent>
    </SelectPortal>
  </SelectRoot>
</template>

<style lang="scss" scoped>
.option {
  padding: 0 12px;
  cursor: pointer;
  &[data-state="checked"] {
    background: var(--sym-zinc-400);
    &:is(.dark *) {
      background: var(--sym-zinc-700);
    }
  }
  &:hover {
    outline: none;
    background: var(--sym-zinc-400);
    &:is(.dark *) {
      background: var(--sym-zinc-600);
    }
  }
}
</style>
