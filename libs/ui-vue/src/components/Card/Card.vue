<script setup lang="ts">
import { computed } from 'vue';
import Icon from '../Icon/Icon.vue';

type CardVariant = 'default' | 'project' | 'experience' | 'process';

interface CardProps {
  /** Card title */
  title: string;
  /** Card description or content text */
  description?: string;
  /** Image URL for the card (used in project variant) */
  image?: string;
  /** Visual style variant */
  variant?: CardVariant;
  /** Optional icon name displayed in the card header */
  icon?: string;
  /** Subtitle or secondary label */
  subtitle?: string;
  /** Tag list displayed at the bottom (e.g., tech stack) */
  tags?: string[];
  /** Optional link URL */
  href?: string;
  /** Step number for process variant */
  step?: number;
  /** Date range for experience variant */
  dateRange?: string;
  /** Whether to show an external link indicator */
  external?: boolean;
}

const props = withDefaults(defineProps<CardProps>(), {
  variant: 'default',
  external: false,
});

const accentColor = computed(() => {
  if (props.variant === 'experience' && props.step) {
    const colors = ['#e8590c', '#1a1a1a', '#495057'];
    return colors[(props.step - 1) % colors.length];
  }
  return '#e8590c';
});
</script>

<template>
  <component
    :is="href ? 'a' : 'div'"
    class="ui-card"
    :class="[`ui-card--${variant}`]"
    :href="href"
    :target="href ? '_blank' : undefined"
    :rel="href ? 'noopener noreferrer' : undefined"
  >
    <!-- Project variant: image header -->
    <div v-if="variant === 'project' && image" class="ui-card__image">
      <img :src="image" :alt="title" />
      <div v-if="external" class="ui-card__external">
        <Icon name="external" :size="16" color="#fff" />
      </div>
    </div>

    <!-- Process variant: step number -->
    <div
      v-if="variant === 'process' && step"
      class="ui-card__step"
      :style="{ color: accentColor }"
    >
      {{ String(step).padStart(2, '0') }}
    </div>

    <!-- Icon display -->
    <div v-if="icon && variant !== 'project'" class="ui-card__icon">
      <Icon :name="icon" :size="variant === 'experience' ? 28 : 24" :color="accentColor" />
    </div>

    <!-- Experience variant: date range badge -->
    <div
      v-if="variant === 'experience' && dateRange"
      class="ui-card__date"
      :style="{ color: accentColor }"
    >
      {{ dateRange }}
    </div>

    <div class="ui-card__body">
      <h3 class="ui-card__title">{{ title }}</h3>
      <p v-if="subtitle" class="ui-card__subtitle" :style="{ color: accentColor }">
        {{ subtitle }}
      </p>
      <p v-if="description" class="ui-card__desc">{{ description }}</p>
    </div>

    <!-- Tags (tech stack) -->
    <div v-if="tags && tags.length" class="ui-card__tags">
      <span v-for="tag in tags" :key="tag" class="ui-card__tag">{{ tag }}</span>
    </div>
  </component>
</template>

<style lang="scss" scoped>
.ui-card {
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border: 1px solid #e9ecef;
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  text-decoration: none;
  color: inherit;
  font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif;
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.1);
    border-color: #dee2e6;
  }
}

// .ui-card:hover {
//   transform: translateY(-4px);
//   box-shadow: 0 12px 32px rgba(0, 0, 0, 0.1);
//   border-color: #dee2e6;
// }

a.ui-card {
  cursor: pointer;
}

/* Image */
.ui-card__image {
  position: relative;
  overflow: hidden;
  aspect-ratio: 4 / 3;
  background: #f8f9fa;
}

.ui-card__image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}

.ui-card:hover .ui-card__image img {
  transform: scale(1.05);
}

.ui-card__external {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.ui-card:hover .ui-card__external {
  opacity: 1;
}

/* Step */
.ui-card__step {
  font-size: 36px;
  font-weight: 800;
  padding: 20px 24px 0;
  line-height: 1;
}

/* Icon */
.ui-card__icon {
  padding: 20px 24px 0;
}

/* Date */
.ui-card__date {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.5px;
  padding: 16px 24px 0;
}

/* Body */
.ui-card__body {
  padding: 12px 24px;
  flex: 1;
}

.ui-card__title {
  font-size: 16px;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0 0 4px;
  line-height: 1.3;
}

.ui-card__subtitle {
  font-size: 13px;
  font-weight: 600;
  margin: 0 0 8px;
}

.ui-card__desc {
  font-size: 13px;
  color: #6c757d;
  margin: 0;
  line-height: 1.6;
}

/* Tags */
.ui-card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 0 24px 20px;
}

.ui-card__tag {
  font-size: 11px;
  color: #868e96;
  background: #f1f3f5;
  padding: 3px 10px;
  border-radius: 100px;
  font-weight: 500;
}

/* Variant: default */
.ui-card--default .ui-card__body {
  padding: 24px;
}

/* Variant: project */
.ui-card--project {
  max-width: 320px;
}

/* Variant: experience */
.ui-card--experience {
  border-top: 3px solid #e8590c;
}

/* Variant: process */
.ui-card--process {
  text-align: center;
  padding-bottom: 8px;
}

.ui-card--process .ui-card__step {
  padding: 24px 24px 0;
}

.ui-card--process .ui-card__body {
  padding: 8px 24px 16px;
}

.ui-card--process .ui-card__title {
  color: #e8590c;
  font-size: 15px;
}

.ui-card--process .ui-card__desc {
  font-size: 12px;
}
</style>
