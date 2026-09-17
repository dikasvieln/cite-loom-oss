<script setup lang="ts">
import { computed } from 'vue';

interface ButtonProps {
  label: string;
  primary?: boolean;
}

const props = withDefaults(defineProps<ButtonProps>(), {
  label: 'Button',
  primary: false,
});

// 🔥 Reusable computed property to control styling based on props
const computedClasses = computed(() => ({
  'bg-blue-500 hover:bg-blue-600': props.primary,
  'bg-gray-300 hover:bg-gray-400': !props.primary,
  'text-white': props.primary,
  'text-gray-900': !props.primary,
}));
</script>

<template>
  <!-- 🔥 Emit click event for interactivity -->
  <button
    type="button"
    :class="computedClasses"
    class="font-medium py-2 px-4 rounded shadow-sm transition-colors"
    @click="$emit('click')"
  >
    {{ label }}
  </button>
</template>

<style scoped></style>
