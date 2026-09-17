import { mount } from '@vue/test-utils';
import Badge from './Badge.vue';

describe('Badge', () => {
  it('renders properly', () => {
    const wrapper = mount(Badge, {});
    expect(wrapper.text()).toContain('Welcome to Badge');
  });
});
