import { mount } from '@vue/test-utils';
import Link from './Link.vue';

describe('Link', () => {
  it('renders properly', () => {
    const wrapper = mount(Link, {});
    expect(wrapper.text()).toContain('Welcome to Link');
  });
});
