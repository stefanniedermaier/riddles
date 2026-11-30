<script setup lang="ts">
import ObstacleArt from './ObstacleArt.vue'
import ShapePiece from './ShapePiece.vue'

/** A flower pot with the fruit of the kind that breaks it growing out of it. */
defineProps<{ kind: number }>()
</script>

<template>
  <span class="pot-art">
    <ObstacleArt type="pot" :kind="kind" />
    <span class="pot-art__fruit"><ShapePiece :kind="kind" special="none" /></span>
  </span>
</template>

<style scoped>
.pot-art {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
}

.pot-art__fruit {
  position: absolute;
  top: -2%;
  left: 27%;
  width: 46%;
  height: 46%;
}
</style>
