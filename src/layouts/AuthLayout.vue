<script setup lang="ts">
import { RouterView } from 'vue-router'
import LanguageSwitch from '@/components/ui/LanguageSwitch.vue'
</script>

<template>
  <div class="auth">
    <section class="mast">
      <p class="kicker">{{ $t('app.kicker') }}</p>
      <h1>FlowDesk</h1>
      <p>{{ $t('app.lead') }}</p>
    </section>
    <section class="panel-side">
      <div class="panel-bar">
        <LanguageSwitch />
      </div>
      <RouterView />
    </section>
  </div>
</template>

<style scoped>
.auth {
  min-height: 100vh;
  display: grid;
  grid-template-columns: minmax(16rem, 0.9fr) minmax(18rem, 1.1fr);
}

.mast {
  padding: 3.5rem 2.5rem;
  border-right: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 0.8rem;
  background:
    linear-gradient(180deg, transparent, rgba(85, 92, 67, 0.06)),
    var(--paper);
}

.mast h1 {
  margin: 0;
  font-size: clamp(3.2rem, 7vw, 5.5rem);
}

.mast p:last-child {
  max-width: 22rem;
  font-size: 1.05rem;
}

.panel-side {
  background: var(--ivory);
  padding: 1.25rem 1.5rem 2.5rem;
  display: flex;
  flex-direction: column;
}

.panel-bar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 2.5rem;
}

@media (max-width: 800px) {
  .auth {
    grid-template-columns: 1fr;
  }

  .mast {
    border-right: 0;
    border-bottom: 1px solid var(--line);
    padding: 1.5rem 1.25rem 1.25rem;
    justify-content: flex-start;
  }

  .mast h1 {
    font-size: 3rem;
  }

  .panel-side {
    padding: 1rem 1.25rem 2rem;
  }
}
</style>
