import { describe, it, expect } from 'vitest';
import { createPresentation } from '../functions/presentation.js';
import {
  addSlide,
  removeSlides,
  moveSlide,
  setActiveSlide,
  duplicateSlide,
  setSlideBackgroundColor,
  setSlideBackgroundImage,
  setSlideBackgroundGradient,
  clearSlideBackground,
} from '../functions/slide.js';
import { addTextObject } from '../functions/objects.js';

function makePresentation() {
  let presentation = createPresentation('Test');
  presentation = addSlide(presentation, 'Second');
  presentation = addSlide(presentation, 'Third');
  return presentation;
}

describe('slide functions', () => {
  it('removes one or more slides immutably', () => {
    const original = makePresentation();
    const firstId = original.slides[0]!.id;
    const secondId = original.slides[1]!.id;

    const oneRemoved = removeSlides(original, [secondId]);
    expect(oneRemoved.slides).toHaveLength(2);
    expect(original.slides).toHaveLength(3);

    const severalRemoved = removeSlides(original, [firstId, secondId]);
    expect(severalRemoved.slides).toHaveLength(1);
    expect(severalRemoved.activeSlideId).toBe(
      severalRemoved.slides[0]?.id,
    );
  });

  it('sets active slide when the ID exists', () => {
    const original = makePresentation();
    const targetId = original.slides[1]!.id;
    const updated = setActiveSlide(original, targetId);

    expect(updated.activeSlideId).toBe(targetId);
    expect(original.activeSlideId).not.toBe(targetId);
  });

  it('does not change the presentation for an unknown active slide ID', () => {
    const original = makePresentation();

    expect(setActiveSlide(original, 'missing')).toBe(original);
  });

  it('moves a slide to another position immutably', () => {
    const original = makePresentation();
    const firstId = original.slides[0]!.id;
    const lastId = original.slides[2]!.id;

    const toStart = moveSlide(original, lastId, 0);
    expect(toStart.slides[0]?.id).toBe(lastId);

    const toEnd = moveSlide(original, firstId, 2);
    expect(toEnd.slides[2]?.id).toBe(firstId);

    const toMiddle = moveSlide(toStart, lastId, 1);
    expect(toMiddle.slides[1]?.id).toBe(lastId);

    expect(original.slides[0]?.id).toBe(firstId);
  });

  it('returns the original presentation for invalid move arguments', () => {
    const original = makePresentation();

    expect(moveSlide(original, 'missing', 0)).toBe(original);
    expect(moveSlide(original, original.slides[0]!.id, -1)).toBe(original);
    expect(moveSlide(original, original.slides[0]!.id, 3)).toBe(original);
  });

  it('duplicates a slide with new IDs', () => {
    const original = makePresentation();
    const slide = original.slides[0]!;
    const slideWithObject = addTextObject(
      slide,
      'Hello',
      10,
      20,
      200,
      50,
      'Arial',
      24,
      '#000000',
    );
    const presentation = {
      ...original,
      slides: [slideWithObject, ...original.slides.slice(1)],
    };

    const updated = duplicateSlide(presentation, slide.id);
    const duplicate = updated.slides[1]!;

    expect(updated.slides).toHaveLength(4);
    expect(duplicate.id).not.toBe(slide.id);
    expect(duplicate.name).toBe('Слайд 1 (копия)');
    expect(duplicate.objects).toHaveLength(1);
    expect(duplicate.objects[0]?.id).not.toBe(slideWithObject.objects[0]?.id);
    expect(presentation.slides).toHaveLength(3);
  });

  it('returns the original presentation when duplicating a missing slide', () => {
    const original = makePresentation();

    expect(duplicateSlide(original, 'missing')).toBe(original);
  });

  it('sets a color background immutably', () => {
    const slide = makePresentation().slides[0]!;
    const updated = setSlideBackgroundColor(slide, '#ff0000');

    expect(updated.background).toEqual({
      type: 'color',
      color: '#ff0000',
    });
    expect(slide.background).toEqual({ type: 'none' });
  });

  it('sets an image background', () => {
    const slide = makePresentation().slides[0]!;
    const updated = setSlideBackgroundImage(slide, 'image.png');

    expect(updated.background).toEqual({
      type: 'image',
      imageUrl: 'image.png',
    });
  });

  it('sets a gradient background and copies the colors array', () => {
    const slide = makePresentation().slides[0]!;
    const colors = ['#000000', '#ffffff'];
    const updated = setSlideBackgroundGradient(slide, colors, 45);

    expect(updated.background).toEqual({
      type: 'gradient',
      colors: ['#000000', '#ffffff'],
      angle: 45,
    });
    expect(updated.background).not.toBe(slide.background);
    expect(updated.background.type === 'gradient' && updated.background.colors)
      .not.toBe(colors);
  });

  it('uses the default gradient angle', () => {
    const slide = makePresentation().slides[0]!;
    const updated = setSlideBackgroundGradient(slide, ['red', 'blue']);

    expect(updated.background).toEqual({
      type: 'gradient',
      colors: ['red', 'blue'],
      angle: 0,
    });
  });

  it('clears the slide background', () => {
    const slide = setSlideBackgroundColor(
      makePresentation().slides[0]!,
      '#ff0000',
    );
    const updated = clearSlideBackground(slide);

    expect(updated.background).toEqual({ type: 'none' });
    expect(slide.background).toEqual({
      type: 'color',
      color: '#ff0000',
    });
  });

  it('keeps the presentation unchanged when removing no slides', () => {
    const original = makePresentation();
    const updated = removeSlides(original, []);

    expect(updated.slides).toEqual(original.slides);
    expect(original.slides).toHaveLength(3);
  });
});