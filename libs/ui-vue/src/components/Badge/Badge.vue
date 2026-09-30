<script setup lang="ts">
interface BadgeProps {
    label: string;
}

defineProps<BadgeProps>()
</script>

<template>
  <span class="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium text-gray-700 ring-1 ring-inset ring-gray-500/10">
    {{ label }}
  </span>
</template>

<style scoped></style>
