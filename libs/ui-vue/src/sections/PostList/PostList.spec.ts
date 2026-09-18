import { mount } from '@vue/test-utils';
import PostList from './PostList.vue';

describe('PostList', () => {
  it('renders properly', () => {
    const wrapper = mount(PostList, {});
    expect(wrapper.text()).toContain('Welcome to PostList');
  });
});
