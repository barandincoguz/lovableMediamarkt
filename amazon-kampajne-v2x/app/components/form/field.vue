<script setup lang="ts">
const props = defineProps({
  label: String,
  required: Boolean,
  placeholder: String,
  error: String,
})

const modelValue = defineModel<string>()
</script>

<template>
  <div class="formField flex gap:4 ai:center">
    <div class="w:100 md@w:box-8 text:right">
      <label>
        {{ label }}
        <span class="text:amber-500" v-if="required">*</span>
      </label>
    </div>
    <div class="flex:1">

      <input type="text" class="w:100 round:2" :placeholder="placeholder" v-model="modelValue">
      <p v-if="error" class="fs:h text:red-400 mt:h">{{ error }}</p>
    </div>
  </div>
</template>
