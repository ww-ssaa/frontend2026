import { describe, it, expect } from 'vitest';
import { createPresentation } from '../functions/presentation.js';
import {
  addTextObject,
  addImageObject,
  removeObject,
  moveObject,
  resizeObject,
  updateTextObjectStyle,
} from '../functions/objects.js';

function makeSlide() {
  return createPresentation('Test').slides[0]!;
}

function makeSlideWithText() {
  return addTextObject(
    makeSlide(),
    'Hello',
    10,
    20,
    200,
    50,
    'Arial',
    24,
    '#000000',
  );
}

function makeSlideWithImage() {
  return addImageObject(
    makeSlide(),
    'image.png',
    10,
    20,
    300,
    200,
  );
}

describe('object functions', () => {
  it('adds a text object without changing the original slide', () => {
    const original = makeSlide();
    const updated = addTextObject(
      original,
      'Hello',
      10,
      20,
      200,
      50,
      'Arial',
      24,
      '#000000',
    );

    expect(updated.objects).toHaveLength(1);
    expect(updated.objects[0]).toMatchObject({
      type: 'text',
      content: 'Hello',
      x: 10,
      y: 20,
      width: 200,
      height: 50,
      fontFamily: 'Arial',
      fontSize: 24,
      fontColor: '#000000',
    });
    expect(original.objects).toHaveLength(0);
    expect(updated).not.toBe(original);
  });

  it('adds an image object without changing the original slide', () => {
    const original = makeSlide();
    const updated = addImageObject(
      original,
      'image.png',
      10,
      20,
      300,
      200,
    );

    expect(updated.objects).toHaveLength(1);
    expect(updated.objects[0]).toMatchObject({
      type: 'image',
      imageUrl: 'image.png',
      x: 10,
      y: 20,
      width: 300,
      height: 200,
    });
    expect(original.objects).toHaveLength(0);
  });

  it('removes an object by ID', () => {
    const withText = makeSlideWithText();
    const objectId = withText.objects[0]!.id;
    const updated = removeObject(withText, objectId);

    expect(updated.objects).toHaveLength(0);
    expect(withText.objects).toHaveLength(1);
  });

  it('leaves the slide unchanged when removing an unknown object', () => {
    const original = makeSlideWithText();
    const updated = removeObject(original, 'missing');

    expect(updated.objects).toEqual(original.objects);
    expect(updated).not.toBe(original);
  });

  it('moves an object to new coordinates', () => {
    const original = makeSlideWithText();
    const objectId = original.objects[0]!.id;
    const updated = moveObject(original, objectId, 100, 150);

    expect(updated.objects[0]).toMatchObject({
      x: 100,
      y: 150,
    });
    expect(original.objects[0]).toMatchObject({
      x: 10,
      y: 20,
    });
  });

  it('does not change objects when moving an unknown ID', () => {
    const original = makeSlideWithText();
    const updated = moveObject(original, 'missing', 100, 150);

    expect(updated.objects).toEqual(original.objects);
  });

  it('resizes an object', () => {
    const original = makeSlideWithText();
    const objectId = original.objects[0]!.id;
    const updated = resizeObject(original, objectId, 400, 100);

    expect(updated.objects[0]).toMatchObject({
      width: 400,
      height: 100,
    });
    expect(original.objects[0]).toMatchObject({
      width: 200,
      height: 50,
    });
  });

  it('does not change objects when resizing an unknown ID', () => {
    const original = makeSlideWithText();
    const updated = resizeObject(original, 'missing', 400, 100);

    expect(updated.objects).toEqual(original.objects);
  });

  it('updates text style', () => {
    const original = makeSlideWithText();
    const objectId = original.objects[0]!.id;
    const updated = updateTextObjectStyle(
      original,
      objectId,
      'Verdana',
      30,
      '#ff0000',
    );

    expect(updated.objects[0]).toMatchObject({
      type: 'text',
      fontFamily: 'Verdana',
      fontSize: 30,
      fontColor: '#ff0000',
    });
    expect(original.objects[0]).toMatchObject({
      fontFamily: 'Arial',
      fontSize: 24,
      fontColor: '#000000',
    });
  });

  it('does not apply text styling to an image', () => {
    const original = makeSlideWithImage();
    const objectId = original.objects[0]!.id;
    const updated = updateTextObjectStyle(
      original,
      objectId,
      'Verdana',
      30,
      '#ff0000',
    );

    expect(updated.objects[0]).toEqual(original.objects[0]);
  });

  it('does not change objects when styling an unknown ID', () => {
    const original = makeSlideWithText();
    const updated = updateTextObjectStyle(
      original,
      'missing',
      'Verdana',
      30,
      '#ff0000',
    );

    expect(updated.objects).toEqual(original.objects);
  });
});