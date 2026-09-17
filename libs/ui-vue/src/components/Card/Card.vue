<script setup lang="ts">
interface CardProps {
  title: string;
  content: string;
}

defineProps<CardProps>();
</script>

<template>
  <div>
    <h1>{{ title }}</h1>
    <p>{{ content }}</p>
  </div>
</template>

<style scoped>
div {
  border: 1px solid #ccc;
  padding: 1rem;
  margin: 1rem;
  border-radius: 0.5rem;
}
</style>
