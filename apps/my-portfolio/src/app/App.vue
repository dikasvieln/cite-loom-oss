<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { RouterView, useRoute, useRouter } from 'vue-router';
import { Navbar } from '@org/ui-vue';
import { useAuthStore } from '../services/authStore';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const notice = ref('');

const navItems = computed(() => [
  { label: 'Home', href: '/', active: route.path === '/' },
  { label: 'About', href: '/about', active: route.path === '/about' },
  { label: 'Blog', href: '/blog', active: route.path === '/blog' },
]);

const navbarUser = computed(() => {
  const currentUser = auth.user.value;
  return currentUser ? { name: currentUser.username, status: 'online' as const } : undefined;
});

function navigate(path: string): void {
  void router.push(path);
}

function logout(): void {
  auth.logout();
  notice.value = 'You have signed out.';
}

onMounted(() => {
  void auth.restore().catch((error: unknown) => {
    notice.value =
      error instanceof Error
        ? `Unable to restore your session: ${error.message}`
        : 'Unable to restore your session.';
  });
});
</script>

<template>
  <div class="app-shell">
    <Navbar
      brand="A"
      brand-accent="M"
      :items="navItems"
      :user="navbarUser"
      @navigate="navigate"
      @sign-in="navigate('/login')"
      @sign-up="navigate('/signup')"
      @avatar-click="logout"
    />
    <p v-if="notice" class="app-notice" role="status">{{ notice }}</p>
    <RouterView />
  </div>
</template>

<style scoped lang="scss">
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

.app-shell {
  min-height: 100vh;
  font-family:
    'Inter',
    'Segoe UI',
    system-ui,
    -apple-system,
    sans-serif;
}

.app-notice {
  margin: 0;
  padding: 12px 24px;
  color: #8a3c00;
  background: #fff4e6;
  text-align: center;
}
</style>
