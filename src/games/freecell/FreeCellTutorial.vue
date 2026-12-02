<script setup lang="ts">
import CardTutorialView from '@/components/cards/CardTutorialView.vue'
import { freecell } from './game'
import { FREECELL_TUTORIAL, tutorialStart } from './logic/tutorial'
</script>

<template>
  <CardTutorialView :game="freecell" :script="FREECELL_TUTORIAL" :start="tutorialStart" play-variant="cells4" />
</template>
