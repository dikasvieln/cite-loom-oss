<script setup lang="ts">
import { computed } from 'vue';
import Icon from '../Icon/Icon.vue';

type ButtonVariant = 'solid' | 'outline' | 'ghost' | 'link';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  /** Text label displayed inside the button */
  label: string;
  /** Visual style variant */
  variant?: ButtonVariant;
  /** Button size */
  size?: ButtonSize;
  /** Optional icon name (displayed before label) */
  icon?: string;
  /** Optional trailing icon name (displayed after label) */
  iconRight?: string;
  /** Whether the button is disabled */
  disabled?: boolean;
  /** Whether button spans full width */
  fullWidth?: boolean;
}

const props = withDefaults(defineProps<ButtonProps>(), {
  variant: 'solid',
  size: 'md',
  disabled: false,
  fullWidth: false,
});

defineEmits<{
  click: [event: MouseEvent];
}>();

const iconSize = computed(() => {
  const sizes: Record<ButtonSize, number> = { sm: 14, md: 16, lg: 18 };
  return sizes[props.size];
});
</script>

<template>
  <button
    type="button"
    class="ui-btn"
    :class="[
      `ui-btn--${variant}`,
      `ui-btn--${size}`,
      { 'ui-btn--full': fullWidth, 'ui-btn--disabled': disabled },
    ]"
    :disabled="disabled"
    @click="$emit('click', $event)"
  >
    <Icon v-if="icon" :name="icon" :size="iconSize" />
    <span class="ui-btn__label">{{ label }}</span>
    <Icon v-if="iconRight" :name="iconRight" :size="iconSize" />
  </button>
</template>

<style scoped>
.ui-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 2px solid transparent;
  cursor: pointer;
  font-weight: 600;
  font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  text-decoration: none;
  line-height: 1;
  white-space: nowrap;
  border-radius: 100px;
}

.ui-btn:focus-visible {
  outline: 2px solid #e8590c;
  outline-offset: 2px;
}

/* Sizes */
.ui-btn--sm {
  padding: 8px 18px;
  font-size: 13px;
}

.ui-btn--md {
  padding: 10px 24px;
  font-size: 14px;
}

.ui-btn--lg {
  padding: 14px 32px;
  font-size: 16px;
}

/* Solid */
.ui-btn--solid {
  background: #e8590c;
  color: #ffffff;
  border-color: #e8590c;
}

.ui-btn--solid:hover:not(:disabled) {
  background: #d9480f;
  border-color: #d9480f;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(232, 89, 12, 0.35);
}

.ui-btn--solid:active:not(:disabled) {
  transform: translateY(0);
  box-shadow: none;
}

/* Outline */
.ui-btn--outline {
  background: transparent;
  color: #1a1a1a;
  border-color: #1a1a1a;
}

.ui-btn--outline:hover:not(:disabled) {
  background: #1a1a1a;
  color: #ffffff;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.ui-btn--outline:active:not(:disabled) {
  transform: translateY(0);
  box-shadow: none;
}

/* Ghost */
.ui-btn--ghost {
  background: transparent;
  color: #1a1a1a;
  border-color: transparent;
}

.ui-btn--ghost:hover:not(:disabled) {
  background: rgba(0, 0, 0, 0.06);
}

/* Link */
.ui-btn--link {
  background: transparent;
  color: #e8590c;
  border-color: transparent;
  padding-left: 4px;
  padding-right: 4px;
  border-radius: 4px;
}

.ui-btn--link:hover:not(:disabled) {
  color: #d9480f;
  text-decoration: underline;
}

/* Full width */
.ui-btn--full {
  width: 100%;
}

/* Disabled */
.ui-btn--disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
