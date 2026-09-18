import { mount } from '@vue/test-utils';
import Navbar from './Navbar.vue';

describe('Navbar', () => {
  it('renders properly', () => {
    const wrapper = mount(Navbar, {});
    expect(wrapper.text()).toContain('Welcome to Navbar');
  });
});
