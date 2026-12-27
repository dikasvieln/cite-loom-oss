<script setup lang="ts">
import { computed, ref } from 'vue';
import Icon from '../Icon/Icon.vue';

type InputType = 'text' | 'email' | 'password' | 'search' | 'url' | 'tel' | 'number';
type InputSize = 'sm' | 'md' | 'lg';

interface InputProps {
  /** Current value (v-model) */
  modelValue?: string;
  /** Input label text */
  label?: string;
  /** Placeholder text */
  placeholder?: string;
  /** HTML input type */
  type?: InputType;
  /** Input size */
  size?: InputSize;
  /** Optional leading icon name */
  icon?: string;
  /** Whether the input is disabled */
  disabled?: boolean;
  /** Whether the input has an error */
  error?: boolean;
  /** Error or helper message text */
  message?: string;
  /** Whether the field is required */
  required?: boolean;
  /** Unique ID for the input */
  id?: string;
}

const props = withDefaults(defineProps<InputProps>(), {
  modelValue: '',
  type: 'text',
  size: 'md',
  disabled: false,
  error: false,
  required: false,
});

const emit = defineEmits<{
  'update:modelValue': [value: string];
  focus: [event: FocusEvent];
  blur: [event: FocusEvent];
}>();

const isFocused = ref(false);
const showPassword = ref(false);

const isPasswordType = computed(() => props.type === 'password');
const computedType = computed(() => {
  if (isPasswordType.value && showPassword.value) return 'text';
  return props.type;
});

const iconSize = computed(() => {
  const sizes: Record<InputSize, number> = { sm: 14, md: 16, lg: 18 };
  return sizes[props.size];
});

function onInput(e: Event) {
  emit('update:modelValue', (e.target as HTMLInputElement).value);
}

function onFocus(e: FocusEvent) {
  isFocused.value = true;
  emit('focus', e);
}

function onBlur(e: FocusEvent) {
  isFocused.value = false;
  emit('blur', e);
}
</script>

<template>
  <div
    class="ui-input"
    :class="[
      `ui-input--${size}`,
      {
        'ui-input--focused': isFocused,
        'ui-input--error': error,
        'ui-input--disabled': disabled,
        'ui-input--has-icon': !!icon,
      },
    ]"
  >
    <label v-if="label" class="ui-input__label" :for="id">
      {{ label }}
      <span v-if="required" class="ui-input__required">*</span>
    </label>

    <div class="ui-input__wrapper">
      <Icon
        v-if="icon"
        :name="icon"
        :size="iconSize"
        class="ui-input__icon"
      />

      <input
        :id="id"
        class="ui-input__field"
        :type="computedType"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :required="required"
        @input="onInput"
        @focus="onFocus"
        @blur="onBlur"
      />

      <button
        v-if="isPasswordType"
        type="button"
        class="ui-input__toggle"
        tabindex="-1"
        @click="showPassword = !showPassword"
      >
        <Icon
          :name="showPassword ? 'search' : 'search'"
          :size="iconSize"
        />
      </button>
    </div>

    <p v-if="message" class="ui-input__message">{{ message }}</p>
  </div>
</template>

<style scoped>
.ui-input {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif;
}

.ui-input__label {
  font-size: 13px;
  font-weight: 600;
  color: #495057;
  letter-spacing: 0.01em;
}

.ui-input__required {
  color: #fa5252;
  margin-left: 2px;
}

.ui-input__wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.ui-input__field {
  width: 100%;
  border: 1.5px solid #dee2e6;
  border-radius: 10px;
  background: #fff;
  color: #1a1a1a;
  font-family: inherit;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  outline: none;
}

.ui-input__field::placeholder {
  color: #adb5bd;
}

/* Sizes */
.ui-input--sm .ui-input__field {
  padding: 8px 12px;
  font-size: 13px;
}

.ui-input--md .ui-input__field {
  padding: 10px 14px;
  font-size: 14px;
}

.ui-input--lg .ui-input__field {
  padding: 14px 18px;
  font-size: 16px;
}

/* Icon padding */
.ui-input--has-icon.ui-input--sm .ui-input__field {
  padding-left: 34px;
}
.ui-input--has-icon.ui-input--md .ui-input__field {
  padding-left: 40px;
}
.ui-input--has-icon.ui-input--lg .ui-input__field {
  padding-left: 48px;
}

.ui-input__icon {
  position: absolute;
  left: 12px;
  color: #adb5bd;
  pointer-events: none;
  transition: color 0.2s ease;
}

/* Focus */
.ui-input--focused .ui-input__field {
  border-color: #e8590c;
  box-shadow: 0 0 0 3px rgba(232, 89, 12, 0.12);
}

.ui-input--focused .ui-input__icon {
  color: #e8590c;
}

/* Error */
.ui-input--error .ui-input__field {
  border-color: #fa5252;
}

.ui-input--error.ui-input--focused .ui-input__field {
  box-shadow: 0 0 0 3px rgba(250, 82, 82, 0.12);
}

.ui-input__message {
  font-size: 12px;
  color: #868e96;
  margin: 0;
}

.ui-input--error .ui-input__message {
  color: #fa5252;
}

/* Disabled */
.ui-input--disabled .ui-input__field {
  background: #f8f9fa;
  color: #adb5bd;
  cursor: not-allowed;
}

/* Password toggle */
.ui-input__toggle {
  position: absolute;
  right: 10px;
  background: none;
  border: none;
  cursor: pointer;
  color: #adb5bd;
  padding: 4px;
  display: flex;
  align-items: center;
  transition: color 0.2s ease;
}

.ui-input__toggle:hover {
  color: #495057;
}
</style>
