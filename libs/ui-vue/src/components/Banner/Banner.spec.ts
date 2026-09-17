import { mount } from '@vue/test-utils';
import Banner from './Banner.vue';

describe('Banner', () => {
  it('renders properly', () => {
    const wrapper = mount(Banner, {});
    expect(wrapper.text()).toContain('Welcome to Banner');
  });
});
