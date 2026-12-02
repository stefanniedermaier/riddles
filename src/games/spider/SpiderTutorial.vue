<script setup lang="ts">
import CardTutorialView from '@/components/cards/CardTutorialView.vue'
import { spider } from './game'
import { DECKS } from './logic/rules'
import { SPIDER_TUTORIAL, tutorialStart } from './logic/tutorial'

/** The tutorial deal uses two suits (a mixed run needs them); *Play* starts with one suit. */
const game = { ...spider, deck: () => DECKS.suits2 }
</script>

<template>
  <CardTutorialView :game="game" :script="SPIDER_TUTORIAL" :start="tutorialStart" play-variant="suits1" />
</template>
