import { beforeEach, describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import FrequencyDial from '@/components/dial/FrequencyDial.vue';
import { useSettingsStore } from '@/stores/settings.store';

const card = { left: 'Cold', right: 'Hot' };

function mountDial(props: Partial<InstanceType<typeof FrequencyDial>['$props']> = {}) {
  const pinia = createPinia();
  useSettingsStore(pinia).soundOn = false;
  return mount(FrequencyDial, {
    global: { plugins: [pinia] },
    props: { card, needle: 0, target: null, open: false, showNeedle: true, ...props },
  });
}

beforeEach(() => localStorage.clear());

describe('FrequencyDial', () => {
  it('keeps the target out of the page while people guess', () => {
    const dial = mountDial({ interactive: true });
    expect(dial.find('.zone-4').exists()).toBe(false);
    expect(dial.html().toLowerCase()).not.toContain('target');
  });

  it('draws all five scoring zones when the target is shown', () => {
    const dial = mountDial({ target: 20, open: true });
    expect(dial.findAll('.zone-label').map((label) => label.text())).toEqual([
      '2',
      '3',
      '4',
      '3',
      '2',
    ]);
  });

  it('works as a slider from the keyboard', async () => {
    const dial = mountDial({ interactive: true, needle: 45 });
    const slider = dial.get('[role="slider"]');
    expect(slider.attributes('aria-valuetext')).toBe('50% towards Hot');
    await slider.trigger('keydown', { key: 'ArrowLeft' });
    await slider.trigger('keydown', { key: 'ArrowRight', shiftKey: true });
    await slider.trigger('keydown', { key: 'Home' });
    expect(dial.emitted('update:needle')).toEqual([[43], [55], [-90]]);
  });

  it('is not a control once the needle is locked', () => {
    const dial = mountDial();
    expect(dial.find('[role="slider"]').exists()).toBe(false);
    expect(dial.get('svg').attributes('aria-hidden')).toBe('true');
  });
});
