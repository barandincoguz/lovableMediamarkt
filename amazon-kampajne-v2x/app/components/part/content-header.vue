<template>
  <header class="conentHeader bd:b1 bd:gray-300 py:2 px:5">
    <div class="flex ai:center">
      <div>
        <h1 class="fs:1 fw:600">
          <span class="text:gray-400">Dashboard/</span>
          <span class="text:ba">Başlangıç</span>
        </h1>
      </div>
      <div class="ms:auto flex gap:2 ai:center">
        <slot name="actions"></slot>
      </div>
    </div>
  </header>
</template>