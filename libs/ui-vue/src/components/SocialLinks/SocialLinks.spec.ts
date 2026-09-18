import { mount } from '@vue/test-utils';
import SocialLinks from './SocialLinks.vue';

describe('SocialLinks', () => {
  it('renders properly', () => {
    const wrapper = mount(SocialLinks, {});
    expect(wrapper.text()).toContain('Welcome to SocialLinks');
  });
});
