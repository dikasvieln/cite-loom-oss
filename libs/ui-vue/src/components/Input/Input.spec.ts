import { mount } from '@vue/test-utils';
import Input from './Input.vue';

describe('Input', () => {
  it('renders properly', () => {
    const wrapper = mount(Input, {});
    expect(wrapper.text()).toContain('Welcome to Input');
  });
});
