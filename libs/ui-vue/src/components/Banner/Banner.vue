<script setup lang="ts">
import Button from '../Button/Button.vue';
import Icon from '../Icon/Icon.vue';

type BannerVariant = 'hero' | 'cta' | 'info';

interface BannerProps {
  /** Main heading text */
  heading: string;
  /** Highlighted word(s) in the heading (rendered with accent color) */
  headingAccent?: string;
  /** Subtitle or pre-heading label */
  subtitle?: string;
  /** Description paragraph */
  description?: string;
  /** Visual style variant */
  variant?: BannerVariant;
  /** Primary CTA button label */
  primaryAction?: string;
  /** Secondary CTA button label */
  secondaryAction?: string;
  /** Primary CTA icon */
  primaryIcon?: string;
  /** Secondary CTA icon */
  secondaryIcon?: string;
  /** Background image URL (optional) */
  backgroundImage?: string;
  /** Tags to display (skills, traits, etc.) */
  tags?: Array<{ label: string; icon?: string }>;
}

const props = withDefaults(defineProps<BannerProps>(), {
  variant: 'hero',
});

defineEmits<{
  primaryClick: [];
  secondaryClick: [];
}>();
</script>

<template>
  <section
    class="ui-banner"
    :class="[`ui-banner--${variant}`]"
    :style="backgroundImage ? { backgroundImage: `url(${backgroundImage})` } : undefined"
  >
    <div class="ui-banner__content">
      <p v-if="subtitle" class="ui-banner__subtitle">{{ subtitle }}</p>

      <h1 v-if="variant === 'hero'" class="ui-banner__heading">
        <template v-if="headingAccent">
          {{ heading.replace(headingAccent, '') }}
          <span class="ui-banner__accent">{{ headingAccent }}</span>
        </template>
        <template v-else>{{ heading }}</template>
      </h1>

      <h2 v-else class="ui-banner__heading ui-banner__heading--secondary">
        <template v-if="headingAccent">
          {{ heading.replace(headingAccent, '') }}
          <span class="ui-banner__accent">{{ headingAccent }}</span>
        </template>
        <template v-else>{{ heading }}</template>
      </h2>

      <p v-if="description" class="ui-banner__desc">{{ description }}</p>

      <!-- Tags / traits -->
      <div v-if="tags && tags.length" class="ui-banner__tags">
        <span v-for="tag in tags" :key="tag.label" class="ui-banner__tag">
          <Icon v-if="tag.icon" :name="tag.icon" :size="16" />
          {{ tag.label }}
        </span>
      </div>

      <!-- Actions -->
      <div v-if="primaryAction || secondaryAction" class="ui-banner__actions">
        <Button
          v-if="primaryAction"
          :label="primaryAction"
          variant="solid"
          size="lg"
          :icon-right="primaryIcon"
          @click="$emit('primaryClick')"
        />
        <Button
          v-if="secondaryAction"
          :label="secondaryAction"
          :variant="variant === 'cta' ? 'outline' : 'outline'"
          size="lg"
          :icon-right="secondaryIcon"
          @click="$emit('secondaryClick')"
        />
      </div>
    </div>

    <div v-if="$slots.visual" class="ui-banner__visual">
      <slot name="visual" />
    </div>
  </section>
</template>

<style scoped>
.ui-banner {
  display: flex;
  align-items: center;
  gap: 48px;
  padding: 64px 48px;
  font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif;
  background-size: cover;
  background-position: center;
  position: relative;
  overflow: hidden;
}

/* Hero */
.ui-banner--hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 24px;
  background: #ffffff;
  min-height: 440px;
}

.ui-banner--hero .ui-banner__content {
  min-width: 0;
  max-width: none;
}

.ui-banner--hero .ui-banner__visual {
  width: 100%;
  justify-content: flex-end;
}

/* CTA (footer-style) */
.ui-banner--cta {
  background: #1a1a1a;
  color: #ffffff;
  border-radius: 24px;
  padding: 48px;
}

.ui-banner--cta .ui-banner__desc {
  color: rgba(255, 255, 255, 0.7);
}

.ui-banner--cta .ui-banner__heading--secondary {
  color: #ffffff;
}

.ui-banner--cta .ui-banner__accent {
  color: #e8590c;
}

/* Info */
.ui-banner--info {
  background: #fff8f1;
  border-radius: 20px;
  padding: 48px;
}

/* Content */
.ui-banner__content {
  flex: 1;
  max-width: 560px;
}

.ui-banner__subtitle {
  font-size: 14px;
  color: #868e96;
  margin: 0 0 8px;
  font-weight: 500;
  letter-spacing: 0.5px;
}

.ui-banner__heading {
  font-size: 52px;
  font-weight: 800;
  color: #1a1a1a;
  margin: 0 0 16px;
  line-height: 1.1;
  letter-spacing: -1.5px;
}

.ui-banner__heading--secondary {
  font-size: 36px;
  letter-spacing: -1px;
}

.ui-banner__accent {
  color: #e8590c;
}

.ui-banner__desc {
  font-size: 15px;
  color: #6c757d;
  margin: 0 0 24px;
  line-height: 1.7;
  max-width: 460px;
}

/* Tags */
.ui-banner__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 32px;
}

.ui-banner__tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #495057;
  font-weight: 500;
}

/* Actions */
.ui-banner__actions {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

/* Visual slot */
.ui-banner__visual {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ui-banner__visual img {
  display: block;
  width: 100%;
  max-width: 380px;
  height: auto;
}

@media (max-width: 768px) {
  .ui-banner {
    flex-direction: column;
    padding: 40px 24px;
    text-align: center;
    border-radius: 0;
  }

  .ui-banner--hero {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
  }

  .ui-banner--hero .ui-banner__visual {
    justify-content: center;
  }

  .ui-banner__heading {
    font-size: 36px;
  }

  .ui-banner__heading--secondary {
    font-size: 28px;
  }

  .ui-banner__actions {
    justify-content: center;
  }

  .ui-banner__tags {
    justify-content: center;
  }
}
</style>
