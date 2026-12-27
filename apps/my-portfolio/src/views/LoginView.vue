<script setup lang="ts">
/**
 * LoginView – Sign-in page for my-portfolio.
 *
 * Uses Avatar, Input, and Button components from @org/ui-vue.
 */
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { Avatar, Input, Button } from '@org/ui-vue';
import { useAuthStore } from '../services/authStore';

const router = useRouter();
const auth = useAuthStore();

const email = ref('');
const password = ref('');
const rememberMe = ref(false);
const isLoading = ref(false);
const errorMsg = ref('');
const passwordBytes = computed(() => new TextEncoder().encode(password.value).length);

const isFormValid = computed(
  () => email.value.includes('@') && passwordBytes.value >= 8
);

async function handleSubmit() {
  if (!isFormValid.value) {
    errorMsg.value = 'Enter a valid email and a password of at least 8 characters.';
    return;
  }

  isLoading.value = true;
  errorMsg.value = '';

  try {
    await auth.login(email.value, password.value, rememberMe.value);
    await router.replace('/');
  } catch (error) {
    errorMsg.value =
      error instanceof Error ? error.message : 'Unable to sign in. Please try again.';
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
  <div class="login-page">
    <!-- Decorative background blobs -->
    <div class="login-page__blob login-page__blob--1" />
    <div class="login-page__blob login-page__blob--2" />

    <div class="login-card">
      <!-- Header -->
      <div class="login-card__header">
        <Avatar name="Guest User" size="xl" />
        <h1 class="login-card__title">Welcome AM</h1>
        <p class="login-card__subtitle">Sign in to your account to continue</p>
      </div>

      <!-- Error message -->
      <Transition name="fade">
        <div v-if="errorMsg" class="login-card__error" role="alert">
          <span>{{ errorMsg }}</span>
        </div>
      </Transition>

      <!-- Form -->
      <form class="login-card__form" @submit.prevent="handleSubmit">
        <Input
          id="login-email"
          v-model="email"
          label="Email address"
          placeholder="you@example.com"
          type="email"
          icon="mail"
          size="lg"
          required
          :error="!!errorMsg && !email.includes('@')"
        />

        <Input
          id="login-password"
          v-model="password"
          label="Password"
          placeholder="Enter your password"
          type="password"
          icon="user"
          size="lg"
          required
          :error="!!errorMsg && passwordBytes < 8"
        />

        <div class="login-card__options">
          <label class="login-card__remember">
            <input v-model="rememberMe" type="checkbox" />
            <span>Remember me</span>
          </label>
          <span class="login-card__account-type">RealWorld account</span>
        </div>

        <Button
          :label="isLoading ? 'Signing in…' : 'Sign In'"
          variant="solid"
          size="lg"
          full-width
          :disabled="isLoading"
          icon="arrow-right"
          @click="handleSubmit"
        />
      </form>

      <!-- Sign Up link -->
      <p class="login-card__signup">
        Don't have an account?
        <router-link to="/signup" class="login-card__signup-link">
          Sign up
        </router-link>
      </p>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

.login-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 80px);
  padding: 40px 24px;
  position: relative;
  overflow: hidden;
  font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif;
}

/* Decorative blobs */
.login-page__blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.35;
  pointer-events: none;
}

.login-page__blob--1 {
  width: 500px;
  height: 500px;
  background: linear-gradient(135deg, #e8590c 0%, #fd7e14 100%);
  top: -150px;
  right: -100px;
  animation: blob-float 8s ease-in-out infinite alternate;
}

.login-page__blob--2 {
  width: 400px;
  height: 400px;
  background: linear-gradient(135deg, #845ef7 0%, #339af0 100%);
  bottom: -120px;
  left: -100px;
  animation: blob-float 10s ease-in-out infinite alternate-reverse;
}

@keyframes blob-float {
  0% {
    transform: translate(0, 0) scale(1);
  }
  100% {
    transform: translate(30px, -20px) scale(1.08);
  }
}

/* Card */
.login-card {
  position: relative;
  width: 100%;
  max-width: 420px;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: 24px;
  padding: 40px 36px;
  box-shadow:
    0 8px 32px rgba(0, 0, 0, 0.08),
    0 1px 4px rgba(0, 0, 0, 0.04);
  animation: card-enter 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}

@keyframes card-enter {
  from {
    opacity: 0;
    transform: translateY(20px) scale(0.97);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* Header */
.login-card__header {
  text-align: center;
  margin-bottom: 28px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.login-card__title {
  font-size: 26px;
  font-weight: 800;
  color: #1a1a1a;
  margin: 0;
  letter-spacing: -0.5px;
}

.login-card__subtitle {
  font-size: 14px;
  color: #868e96;
  margin: 0;
}

/* Error */
.login-card__error {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  background: #fff5f5;
  border: 1px solid #ffc9c9;
  border-radius: 10px;
  color: #c92a2a;
  font-size: 13px;
  margin-bottom: 16px;
}

.fade-enter-active,
.fade-leave-active {
  transition: all 0.25s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

/* Form */
.login-card__form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

/* Options row */
.login-card__options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
}

.login-card__remember {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #495057;
  cursor: pointer;
  font-weight: 500;
}

.login-card__remember input[type='checkbox'] {
  accent-color: #e8590c;
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.login-card__account-type {
  color: #868e96;
  font-weight: 500;
}

/* Sign Up link */
.login-card__signup {
  text-align: center;
  margin: 20px 0 0;
  font-size: 13px;
  color: #868e96;
}

.login-card__signup-link {
  color: #e8590c;
  font-weight: 600;
  text-decoration: none;
  transition: color 0.2s ease;
}

.login-card__signup-link:hover {
  color: #d9480f;
  text-decoration: underline;
}

/* Responsive */
@media (max-width: 480px) {
  .login-card {
    padding: 28px 24px;
    border-radius: 20px;
  }
}
</style>
