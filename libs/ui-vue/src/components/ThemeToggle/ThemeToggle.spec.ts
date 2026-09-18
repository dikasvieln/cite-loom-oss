import { mount } from '@vue/test-utils';
import ThemeToggle from './ThemeToggle.vue';

describe('ThemeToggle', () => {
  it('renders properly', () => {
    const wrapper = mount(ThemeToggle, {});
    expect(wrapper.text()).toContain('Welcome to ThemeToggle');
  });
});
