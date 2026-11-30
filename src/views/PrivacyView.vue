<script setup lang="ts">
import AppBar from '@/components/AppBar.vue'
import AppIcon from '@/components/AppIcon.vue'
import ProviderAddress from '@/components/ProviderAddress.vue'
import { t, type MessageKey } from '@/core/i18n'
import { repoUrl } from '@/core/legal'
const githubPrivacyUrl =
  'https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement'

const sections: { title: MessageKey; text: MessageKey }[] = [
  { title: 'privacy.storedTitle', text: 'privacy.stored' },
  { title: 'privacy.hostingTitle', text: 'privacy.hosting' },
  { title: 'privacy.shareTitle', text: 'privacy.share' },
  { title: 'privacy.controlTitle', text: 'privacy.control' },
  { title: 'privacy.rightsTitle', text: 'privacy.rights' },
]
</script>

<template>
  <AppBar :title="t('privacy.title')" back-to="/settings" />

  <main class="page privacy">
    <section class="card summary">
      <AppIcon name="lock" :size="28" class="summary__icon" />
      <div>
        <h2>{{ t('privacy.summaryTitle') }}</h2>
        <p>{{ t('privacy.summary') }}</p>
      </div>
    </section>

    <section v-for="section in sections" :key="section.title" class="block">
      <h2 class="section-title">{{ t(section.title) }}</h2>
      <p>{{ t(section.text) }}</p>
      <a
        v-if="section.title === 'privacy.hostingTitle'"
        :href="githubPrivacyUrl"
        target="_blank"
        rel="noopener"
        class="link"
      >
        {{ t('privacy.githubPrivacy') }} <AppIcon name="external" :size="16" />
      </a>
    </section>

    <!-- Art. 21(4) GDPR: the right to object is presented clearly and separately. -->
    <section class="card objection" aria-labelledby="privacy-objection">
      <h2 id="privacy-objection">{{ t('privacy.objectionTitle') }}</h2>
      <p>{{ t('privacy.objection') }}</p>
    </section>

    <section class="block">
      <h2 class="section-title">{{ t('privacy.contactTitle') }}</h2>
      <p>{{ t('privacy.contact') }}</p>
      <ProviderAddress />
      <br />
      <a :href="repoUrl" target="_blank" rel="noopener" class="link">
        {{ t('privacy.projectPage') }} <AppIcon name="external" :size="16" />
      </a>
    </section>
  </main>
</template>

<style scoped>
.summary {
  display: flex;
  gap: var(--space-3);
  padding: var(--space-4);
  /* Square note with a coloured edge (design guide: square UI). */
  border-left: 6px solid var(--color-success);
  border-radius: 0;
  background: color-mix(in srgb, var(--color-success) 9%, var(--color-surface));
}

.summary__icon {
  color: var(--color-success);
}

.summary h2 {
  font-size: var(--text-md);
  font-weight: 800;
}

.summary p {
  margin-top: var(--space-1);
}

.objection {
  padding: var(--space-4);
  border: 2px solid var(--color-text);
  border-radius: 0;
}

.objection h2 {
  font-size: var(--text-md);
  font-weight: 800;
}

.objection p {
  margin-top: var(--space-1);
  line-height: 1.55;
}

.block p {
  line-height: 1.55;
}

.link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  margin-top: var(--space-2);
  font-weight: 600;
  text-decoration: none;
}
</style>
