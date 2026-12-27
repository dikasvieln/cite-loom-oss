<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router';
</script>

<template>
  <div class="app-shell">
    <header class="app-header">
      <div class="app-header__inner">
        <RouterLink to="/" class="app-header__logo">
          <span class="app-header__logo-text"
            >A<span class="accent">M</span>.</span
          >
        </RouterLink>
        <nav class="app-header__nav">
          <RouterLink
            to="/"
            class="app-header__link"
            exact-active-class="active"
            >Home</RouterLink
          >
          <RouterLink
            to="/about"
            class="app-header__link"
            active-class="active"
            >About</RouterLink
          >
          <RouterLink
            to="/blog"
            class="app-header__link"
            active-class="active"
            >Blog</RouterLink
          >
          <RouterLink to="/login" class="app-header__link">Sign In</RouterLink>
          <RouterLink to="/signup" class="app-header__link--sign-up"
            >Sign Up</RouterLink
          >
        </nav>
      </div>
    </header>
    <RouterView />
  </div>
</template>

<style scoped lang="scss">
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

.app-shell {
  font-family:
    'Inter',
    'Segoe UI',
    system-ui,
    -apple-system,
    sans-serif;
}

.app-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid #f1f3f5;
}

.app-header__inner {
  max-width: 1100px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 48px;
}

.app-header__logo {
  text-decoration: none;
}

.app-header__logo-text {
  font-size: 24px;
  font-weight: 800;
  color: #1a1a1a;
  letter-spacing: -1px;

  .accent {
    color: #e8590c;
  }
}

.app-header__nav {
  display: flex;
  gap: 32px;
}

.app-header__link {
  text-decoration: none;
  color: #6c757d;
  font-size: 14px;
  font-weight: 500;
  transition: color 0.2s ease;
  position: relative;

  &--sign-up {
    backrgound: aquamarine;
    font-size: 14px;
    font-weight: 500;
    transition: color 0.2s ease;
    position: relative;
  }

  &:hover,
  &.active {
    color: #e8590c;
  }

  &.active::after {
    content: '';
    position: absolute;
    bottom: -4px;
    left: 0;
    right: 0;
    height: 2px;
    background: #e8590c;
    border-radius: 1px;
  }
}

@media (max-width: 768px) {
  .app-header__inner {
    padding: 12px 24px;
  }

  .app-header__nav {
    gap: 20px;
  }
}
</style>
