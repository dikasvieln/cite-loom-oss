import { mount } from '@vue/test-utils';
import SearchInput from './SearchInput.vue';

describe('SearchInput', () => {
  it('renders properly', () => {
    const wrapper = mount(SearchInput, {});
    expect(wrapper.text()).toContain('Welcome to SearchInput');
  });
});
