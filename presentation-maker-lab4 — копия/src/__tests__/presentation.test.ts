import { describe, it, expect } from 'vitest';
import {
  createPresentation,
  updatePresentationName,
  savePresentation,
  loadPresentation,
} from '../functions/presentation.js';
import { addSlide } from '../functions/slide.js';

describe('presentation functions', () => {
  it('creates a presentation with a default active slide', () => {
    const presentation = createPresentation('My Presentation');

    expect(presentation.name).toBe('My Presentation');
    expect(presentation.slides).toHaveLength(1);
    expect(presentation.activeSlideId).toBe(presentation.slides[0]?.id);
    expect(presentation.slides[0]?.background).toEqual({ type: 'none' });
    expect(presentation.slides[0]?.objects).toEqual([]);
  });

  it('updates the presentation name immutably', () => {
    const original = createPresentation('Old name');
    const updated = updatePresentationName(original, 'New name');

    expect(updated.name).toBe('New name');
    expect(original.name).toBe('Old name');
    expect(updated).not.toBe(original);
    expect(updated.slides).toBe(original.slides);
  });

  it('saves and loads a presentation', () => {
    const original = createPresentation('Saved presentation');
    const json = savePresentation(original);
    const loaded = loadPresentation(json);

    expect(typeof json).toBe('string');
    expect(JSON.parse(json)).toEqual(original);
    expect(loaded).toEqual(original);
  });

  it('adds a slide without mutating the original presentation', () => {
    const original = createPresentation('Test');
    const updated = addSlide(original, 'Second slide');

    expect(updated.slides).toHaveLength(2);
    expect(updated.slides[1]?.name).toBe('Second slide');
    expect(original.slides).toHaveLength(1);
    expect(updated).not.toBe(original);
  });

  it('uses a default name when adding a slide without a name', () => {
    const presentation = createPresentation('Test');
    const updated = addSlide(presentation);

    expect(updated.slides[1]?.name).toBe('Слайд 2');
  });
});