<script setup lang="ts">
import { computed } from 'vue';

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
type AvatarStatus = 'online' | 'offline' | 'away' | 'busy' | 'none';

interface AvatarProps {
  /** Image source URL */
  src?: string;
  /** Alt text for the image */
  alt?: string;
  /** User's full name – used for initials fallback */
  name?: string;
  /** Avatar size */
  size?: AvatarSize;
  /** Online status indicator */
  status?: AvatarStatus;
  /** Whether the avatar is a clickable button */
  clickable?: boolean;
}

const props = withDefaults(defineProps<AvatarProps>(), {
  alt: 'User avatar',
  size: 'md',
  status: 'none',
  clickable: false,
});

defineEmits<{
  click: [event: MouseEvent];
}>();

const initials = computed(() => {
  if (!props.name) return '?';
  const parts = props.name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return parts[0].substring(0, 2).toUpperCase();
});

const sizeMap: Record<AvatarSize, number> = {
  xs: 28,
  sm: 32,
  md: 40,
  lg: 56,
  xl: 80,
};

const fontSize = computed(() => {
  const fontSizes: Record<AvatarSize, number> = {
    xs: 10,
    sm: 11,
    md: 14,
    lg: 18,
    xl: 26,
  };
  return fontSizes[props.size];
});

const dimension = computed(() => sizeMap[props.size]);

const hasImage = computed(() => !!props.src);

/** Generate a deterministic pastel hue from the name string */
const bgColor = computed(() => {
  if (hasImage.value) return 'transparent';
  const str = props.name || '?';
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 55%, 60%)`;
});
</script>

<template>
  <component
    :is="clickable ? 'button' : 'span'"
    class="ui-avatar"
    :class="[
      `ui-avatar--${size}`,
      { 'ui-avatar--clickable': clickable },
    ]"
    :style="{
      width: `${dimension}px`,
      height: `${dimension}px`,
      backgroundColor: bgColor,
    }"
    :type="clickable ? 'button' : undefined"
    @click="clickable ? $emit('click', $event) : undefined"
  >
    <img
      v-if="hasImage"
      :src="src"
      :alt="alt"
      class="ui-avatar__img"
    />
    <span
      v-else
      class="ui-avatar__initials"
      :style="{ fontSize: `${fontSize}px` }"
    >
      {{ initials }}
    </span>

    <span
      v-if="status !== 'none'"
      class="ui-avatar__status"
      :class="`ui-avatar__status--${status}`"
    />
  </component>
</template>

<style scoped>
.ui-avatar {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  overflow: visible;
  border: 2px solid #fff;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.06);
  font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  flex-shrink: 0;
  background: none;
  padding: 0;
  cursor: default;
  line-height: 1;
}

.ui-avatar--clickable {
  cursor: pointer;
}

.ui-avatar--clickable:hover {
  transform: scale(1.05);
  box-shadow:
    0 0 0 1px rgba(0, 0, 0, 0.06),
    0 4px 12px rgba(0, 0, 0, 0.12);
}

.ui-avatar--clickable:active {
  transform: scale(0.97);
}

.ui-avatar--clickable:focus-visible {
  outline: 2px solid #e8590c;
  outline-offset: 2px;
}

.ui-avatar__img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.ui-avatar__initials {
  color: #fff;
  font-weight: 700;
  letter-spacing: 0.5px;
  user-select: none;
}

/* Status indicator */
.ui-avatar__status {
  position: absolute;
  bottom: 0;
  right: 0;
  border-radius: 50%;
  border: 2px solid #fff;
}

.ui-avatar--xs .ui-avatar__status,
.ui-avatar--sm .ui-avatar__status {
  width: 8px;
  height: 8px;
}

.ui-avatar--md .ui-avatar__status {
  width: 10px;
  height: 10px;
}

.ui-avatar--lg .ui-avatar__status,
.ui-avatar--xl .ui-avatar__status {
  width: 14px;
  height: 14px;
}

.ui-avatar__status--online {
  background: #40c057;
}

.ui-avatar__status--offline {
  background: #adb5bd;
}

.ui-avatar__status--away {
  background: #fab005;
}

.ui-avatar__status--busy {
  background: #fa5252;
}
</style>
