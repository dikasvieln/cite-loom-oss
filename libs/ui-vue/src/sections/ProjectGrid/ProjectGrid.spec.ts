import { mount } from '@vue/test-utils';
import ProjectGrid from './ProjectGrid.vue';

describe('ProjectGrid', () => {
  it('renders properly', () => {
    const wrapper = mount(ProjectGrid, {});
    expect(wrapper.text()).toContain('Welcome to ProjectGrid');
  });
});
