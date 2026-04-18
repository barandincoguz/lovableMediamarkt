<template>
  <div class="loading" style="font-size:200px;--duration:1.25s;--num-dot:6;">
    <div style="--index:0"></div>
    <div style="--index:1"></div>
    <div style="--index:2"></div>
    <div style="--index:3"></div>
    <div style="--index:4"></div>
    <div style="--index:5"></div>
    <div style="--index:6"></div>
    <div style="--index:7"></div>
    <div style="--index:8"></div>
    <div style="--index:9"></div>
  </div>
</template>
<style scoped lang="scss">
.loading {
  font-size: 100px;
  /* Default value */
  --duration: 1s;
  /* Default value */
  --num-dot: 10;
  /* Default value */
  --color-dot: var(--sym-purple-650);
  /* Default value */
  --box-color: rgb(50, 50, 50);
  /* Default value */
}

.loading>* {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  transform: rotate(calc((360deg / var(--num-dot)
          /* Number of child */
        ) * var(--index)));
}

.loading>*::before {
  position: absolute;
  content: '';
  top: .15em;
  width: .1em;
  height: .1em;
  transform: scale(0);
  border-radius: 50%;
  background-color: var(--color-dot);
  animation: scaleTo1 var(--duration) ease-in-out calc(var(--duration) / var(--num-dot) * var(--index)) infinite reverse;
}

@keyframes scaleTo1 {
  0% {
    transform: scale(.25);
    opacity: .25;
  }

  100% {
    transform: scale(1);
    opacity: 1;
  }
}


.loading {
  width: 90px;
  aspect-ratio: 1;
  border-radius: .2em;
  position: relative;
}

/* Box style only */
.loading::before {
  content: '';
  position: absolute;
  background-color: var(--box-color);
}
</style>