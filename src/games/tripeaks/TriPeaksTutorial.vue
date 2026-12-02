<script setup lang="ts">
import CardTutorialView from '@/components/cards/CardTutorialView.vue'
import { tripeaks } from './game'
import { TRIPEAKS_TUTORIAL, tutorialStart } from './logic/tutorial'
</script>

<template>
  <CardTutorialView :game="tripeaks" :script="TRIPEAKS_TUTORIAL" :start="tutorialStart" play-variant="easy" />
</template>
