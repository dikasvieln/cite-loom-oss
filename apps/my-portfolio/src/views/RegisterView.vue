<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../services/authStore';

const router = useRouter();
const auth = useAuthStore();
const username = ref('');
const email = ref('');
const password = ref('');
const isLoading = ref(false);
const errorMessage = ref('');

async function handleSubmit() {
  const passwordBytes = new TextEncoder().encode(password.value).length;
  if (
    username.value.trim().length === 0 ||
    username.value.trim().length > 50 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ||
    passwordBytes < 8 ||
    passwordBytes > 72
  ) {
    errorMessage.value =
      'Use a username up to 50 characters, a valid email, and a password of 8–72 UTF-8 bytes.';
    return;
  }

  isLoading.value = true;
  errorMessage.value = '';
  try {
    await auth.register(username.value, email.value, password.value);
    await router.replace('/');
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Unable to create your account. Please try again.';
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
  <main class="signup-page">
    <section class="signup-card" aria-labelledby="signup-title">
      <p class="signup-card__eyebrow">AM Web Personal</p>
      <h1 id="signup-title">Create your account</h1>
      <p class="signup-card__subtitle">
        Register with your email to create an account.
      </p>

      <form class="signup-form" @submit.prevent="handleSubmit">
        <label for="signup-username">Username</label>
        <input
          id="signup-username"
          name="username"
          type="text"
          autocomplete="username"
          placeholder="Choose a username"
          v-model="username"
          maxlength="50"
          required
        />

        <label for="signup-email">Email address</label>
        <input
          id="signup-email"
          name="email"
          type="email"
          autocomplete="email"
          placeholder="you@example.com"
          v-model="email"
          required
        />

        <label for="signup-password">Password</label>
        <input
          id="signup-password"
          name="password"
          type="password"
          autocomplete="new-password"
          placeholder="At least 8 characters"
          v-model="password"
          minlength="8"
          required
        />

        <button type="submit" :disabled="isLoading">
          {{ isLoading ? 'Creating account…' : 'Create account' }}
        </button>
      </form>

      <p v-if="errorMessage" class="signup-card__notice" role="alert">
        {{ errorMessage }}
      </p>

      <p class="signup-card__signin">
        Already have an account?
        <router-link to="/login">Sign in</router-link>
      </p>
    </section>
  </main>
</template>

<style lang="scss" scoped>
.signup-page {
  display: grid;
  min-height: calc(100vh - 80px);
  place-items: center;
  padding: 40px 20px;
  background:
    radial-gradient(circle at 90% 10%, #fff0e6 0, transparent 30%),
    radial-gradient(circle at 10% 90%, #f0edff 0, transparent 30%);
  font-family: Inter, 'Segoe UI', system-ui, sans-serif;
}

.signup-card {
  width: min(100%, 440px);
  padding: 40px;
  border: 1px solid #e9ecef;
  border-radius: 20px;
  background: #fff;
  box-shadow: 0 16px 48px rgb(26 26 26 / 8%);
}

.signup-card__eyebrow {
  margin: 0 0 8px;
  color: #e8590c;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.1em;
}

.signup-card h1 {
  margin: 0;
  color: #1a1a1a;
  font-size: 28px;
}

.signup-card__subtitle {
  margin: 8px 0 24px;
  color: #6c757d;
  font-size: 14px;
  line-height: 1.6;
}

.signup-form {
  display: grid;
  gap: 10px;
}

.signup-form label {
  margin-top: 6px;
  color: #343a40;
  font-size: 13px;
  font-weight: 600;
}

.signup-form input {
  width: 100%;
  padding: 12px 14px;
  border: 1px solid #ced4da;
  border-radius: 9px;
  color: #212529;
  font: inherit;
}

.signup-form input:focus {
  border-color: #e8590c;
  outline: 3px solid rgb(232 89 12 / 15%);
}

.signup-form button {
  margin-top: 12px;
  padding: 13px 18px;
  border: 0;
  border-radius: 9px;
  background: #e8590c;
  color: #fff;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.signup-form button:hover {
  background: #d9480f;
}

.signup-form button:disabled {
  cursor: wait;
  opacity: 0.7;
}

.signup-card__notice {
  padding: 12px;
  border-radius: 8px;
  background: #fff8f1;
  color: #8a3d10;
  font-size: 13px;
  line-height: 1.5;
}

.signup-card__signin {
  margin: 24px 0 0;
  color: #6c757d;
  font-size: 13px;
  text-align: center;
}

.signup-card__signin a {
  color: #c94d0a;
  font-weight: 600;
}

@media (max-width: 480px) {
  .signup-card {
    padding: 28px 22px;
  }
}
</style>