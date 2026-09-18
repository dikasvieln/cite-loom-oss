import { mount } from '@vue/test-utils';
import Herobanner from './Herobanner.vue';

describe('Herobanner', () => {
  it('renders properly', () => {
    const wrapper = mount(Herobanner, {});
    expect(wrapper.text()).toContain('Welcome to Herobanner');
  });
});
