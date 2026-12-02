<script setup lang="ts">
import CardTutorialView from '@/components/cards/CardTutorialView.vue'
import { solitaire } from './game'
import { SOLITAIRE_TUTORIAL, tutorialStart } from './logic/tutorial'
</script>

<template>
  <CardTutorialView :game="solitaire" :script="SOLITAIRE_TUTORIAL" :start="tutorialStart" play-variant="draw1" />
</template>
