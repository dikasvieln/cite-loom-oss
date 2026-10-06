

<script setup lang="ts">
import Icon from '../Icon/Icon.vue';

interface BadgeProps {
  label: string;
  icon?: string;
  variant?: string;
}

const props = withDefaults(defineProps<BadgeProps>(), {
  variant: 'default',
});
</script>

<template>
  <div class="ui-badge" :class="`ui-badge--${variant}`">
    <span v-if="props.icon" class="ui-badge__icon">{{ props.icon }}</span>
    <span class="ui-badge__label">{{ props.label }}</span>
  </div>
</template>

<style lang="scss" scoped>
.ui-badge {
  display: inline-flex;
  align-items: center;
  border-radius: var(--radius-pill, 9999px);
  font-size: var(--font-size-sm, 14px);
  font-weight: 600;
  color: var(--color-neutral-800, #1a1d26);
  background: var(--color-neutral-100, #f5f7fa);
  border: 1px solid var(--color-neutral-200, #dee1e6);
  padding: 0.25rem 0.75rem;

  &--primary {
    background: var(--color-primary, #06b6d4);
    color: #ffffff;
  }
}
</style>
