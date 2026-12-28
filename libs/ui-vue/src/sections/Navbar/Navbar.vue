<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import Avatar from '../../components/Avatar/Avatar.vue';
import Button from '../../components/Button/Button.vue';
import Icon from '../../components/Icon/Icon.vue';

interface NavItem {
  /** Display label */
  label: string;
  /** Link href — use '#section-id' for smooth scroll anchors */
  href: string;
  /** Whether this is the currently active item */
  active?: boolean;
}

interface NavbarProps {
  /** Brand text (left side) */
  brand?: string;
  /** Brand accent character(s) */
  brandAccent?: string;
  /** Navigation items */
  items?: NavItem[];
  /** Show Sign In / Sign Up buttons */
  showAuth?: boolean;
  /** Logged-in user avatar (shows instead of auth buttons) */
  user?: {
    name: string;
    src?: string;
    status?: 'online' | 'offline' | 'away' | 'busy' | 'none';
  };
}

const props = withDefaults(defineProps<NavbarProps>(), {
  brand: 'A',
  brandAccent: 'M',
  items: () => [],
  showAuth: true,
});

const emit = defineEmits<{
  'sign-in': [];
  'sign-up': [];
  'avatar-click': [];
  navigate: [href: string];
}>();

const scrolled = ref(false);
const mobileOpen = ref(false);

function onScroll() {
  scrolled.value = window.scrollY > 8;
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
});

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll);
});

function handleNav(item: NavItem) {
  mobileOpen.value = false;

  // Smooth scroll for hash links
  if (item.href.startsWith('#')) {
    const el = document.querySelector(item.href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
  }

  emit('navigate', item.href);
}
</script>

<template>
  <header class="ui-navbar" :class="{ 'ui-navbar--scrolled': scrolled }">
    <div class="ui-navbar__inner">
      <!-- Brand -->
      <a class="ui-navbar__brand" href="/" @click.prevent="$emit('navigate', '/')">
        <span class="ui-navbar__brand-text">
          {{ brand }}<span class="ui-navbar__brand-accent">{{ brandAccent }}</span>.
        </span>
      </a>

      <!-- Desktop nav -->
      <nav class="ui-navbar__nav">
        <a
          v-for="item in items"
          :key="item.label"
          class="ui-navbar__link"
          :class="{ 'ui-navbar__link--active': item.active }"
          :href="item.href"
          @click.prevent="handleNav(item)"
        >
          {{ item.label }}
        </a>
      </nav>

      <!-- Auth / Avatar -->
      <div class="ui-navbar__actions">
        <template v-if="user">
          <Avatar
            :src="user.src"
            :name="user.name"
            :status="user.status || 'online'"
            size="sm"
            :clickable="true"
            @click="$emit('avatar-click')"
          />
        </template>
        <template v-else-if="showAuth">
          <Button
            label="Sign In"
            variant="ghost"
            size="sm"
            @click="$emit('sign-in')"
          />
          <Button
            label="Sign Up"
            variant="solid"
            size="sm"
            icon="user"
            @click="$emit('sign-up')"
          />
        </template>
      </div>

      <!-- Mobile hamburger -->
      <button
        class="ui-navbar__hamburger"
        :class="{ 'ui-navbar__hamburger--open': mobileOpen }"
        @click="mobileOpen = !mobileOpen"
        aria-label="Toggle navigation"
      >
        <Icon :name="mobileOpen ? 'check' : 'menu'" :size="22" />
      </button>
    </div>

    <!-- Mobile drawer -->
    <Transition name="slide">
      <div v-if="mobileOpen" class="ui-navbar__mobile">
        <a
          v-for="item in items"
          :key="item.label"
          class="ui-navbar__mobile-link"
          :class="{ 'ui-navbar__mobile-link--active': item.active }"
          :href="item.href"
          @click.prevent="handleNav(item)"
        >
          {{ item.label }}
        </a>
        <div v-if="!user && showAuth" class="ui-navbar__mobile-auth">
          <Button
            label="Sign In"
            variant="ghost"
            size="md"
            full-width
            @click="$emit('sign-in'); mobileOpen = false"
          />
          <Button
            label="Sign Up"
            variant="solid"
            size="md"
            icon="user"
            full-width
            @click="$emit('sign-up'); mobileOpen = false"
          />
        </div>
      </div>
    </Transition>
  </header>
</template>

<style scoped>
.ui-navbar {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-bottom: 1px solid transparent;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.ui-navbar--scrolled {
  border-bottom-color: #f1f3f5;
  box-shadow: 0 1px 8px rgba(0, 0, 0, 0.04);
}

.ui-navbar__inner {
  max-width: 1100px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 48px;
}

/* Brand */
.ui-navbar__brand {
  text-decoration: none;
}

.ui-navbar__brand-text {
  font-size: 24px;
  font-weight: 800;
  color: #1a1a1a;
  letter-spacing: -1px;
  font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif;
}

.ui-navbar__brand-accent {
  color: #e8590c;
}

/* Nav links */
.ui-navbar__nav {
  display: flex;
  gap: 32px;
}

.ui-navbar__link {
  text-decoration: none;
  color: #6c757d;
  font-size: 14px;
  font-weight: 500;
  transition: color 0.2s ease;
  position: relative;
  padding: 4px 0;
  font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif;
}

.ui-navbar__link::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 50%;
  width: 0;
  height: 2px;
  background: #e8590c;
  border-radius: 1px;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  transform: translateX(-50%);
}

.ui-navbar__link:hover {
  color: #e8590c;
}

.ui-navbar__link:hover::after {
  width: 100%;
}

.ui-navbar__link--active {
  color: #e8590c;
}

.ui-navbar__link--active::after {
  width: 100%;
}

/* Actions */
.ui-navbar__actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

/* Hamburger */
.ui-navbar__hamburger {
  display: none;
  background: none;
  border: none;
  cursor: pointer;
  color: #1a1a1a;
  padding: 6px;
  border-radius: 8px;
  transition: background 0.2s ease;
}

.ui-navbar__hamburger:hover {
  background: rgba(0, 0, 0, 0.05);
}

/* Mobile drawer */
.ui-navbar__mobile {
  display: none;
  flex-direction: column;
  padding: 12px 48px 24px;
  gap: 4px;
  border-top: 1px solid #f1f3f5;
}

.ui-navbar__mobile-link {
  text-decoration: none;
  color: #495057;
  font-size: 15px;
  font-weight: 500;
  padding: 12px 16px;
  border-radius: 10px;
  transition: all 0.15s ease;
  font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif;
}

.ui-navbar__mobile-link:hover,
.ui-navbar__mobile-link--active {
  background: rgba(232, 89, 12, 0.06);
  color: #e8590c;
}

.ui-navbar__mobile-auth {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #f1f3f5;
}

/* Slide transition */
.slide-enter-active,
.slide-leave-active {
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  max-height: 0;
}

.slide-enter-to,
.slide-leave-from {
  opacity: 1;
  max-height: 400px;
}

/* Responsive */
@media (max-width: 768px) {
  .ui-navbar__inner {
    padding: 12px 24px;
  }

  .ui-navbar__nav,
  .ui-navbar__actions {
    display: none;
  }

  .ui-navbar__hamburger {
    display: flex;
  }

  .ui-navbar__mobile {
    display: flex;
    padding: 12px 24px 24px;
  }
}
</style>
