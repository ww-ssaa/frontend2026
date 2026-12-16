import { beforeEach, describe, expect, it } from 'vitest';

import { createTestPresentation } from '../data.js';
import { store } from '../store/index.js';
import {
  addSlide,
  beginHistory,
  moveObjects,
  redo,
  removeSlides,
  setActiveSlide,
  setPresentation,
  setPreviewMode,
  setSlideBackgroundColor,
  undo,
} from '../store/slices/presentationSlice.js';

function resetStore(): void {
  store.dispatch(setPresentation(createTestPresentation()));
}

function getState() {
  return store.getState().presentation;
}

describe('presentation store', () => {
  beforeEach(() => {
    resetStore();
  });

  it('initializes the presentation and selects the first slide', () => {
    const state = getState();

    expect(state.presentation?.slides).toHaveLength(3);
    expect(state.presentation?.activeSlideId).toBe(
      state.presentation?.slides[0]?.id,
    );
    expect(state.selectedObjectIds).toEqual([]);
    expect(state.canUndo).toBe(false);
    expect(state.canRedo).toBe(false);
  });

  it('adds a slide and supports undo/redo', () => {
    const initial = getState().presentation;

    store.dispatch(addSlide({ slideName: 'Новый слайд' }));

    const afterAdd = getState().presentation;

    expect(afterAdd?.slides).toHaveLength(4);
    expect(afterAdd?.slides[3]?.name).toBe('Новый слайд');
    expect(getState().canUndo).toBe(true);

    store.dispatch(undo());

    expect(getState().presentation).toEqual(initial);
    expect(getState().canRedo).toBe(true);

    store.dispatch(redo());

    expect(getState().presentation).toEqual(afterAdd);
  });

  it('undoes a slide background change', () => {
    const slideId = getState().presentation?.activeSlideId;
    expect(slideId).toBeTruthy();

    const originalBackground = getState().presentation?.slides.find(
      (slide) => slide.id === slideId,
    )?.background;

    store.dispatch(
      setSlideBackgroundColor({ slideId: slideId as string, color: '#ff0000' }),
    );

    const changedSlide = getState().presentation?.slides.find(
      (slide) => slide.id === slideId,
    );
    expect(changedSlide?.background).toEqual({
      type: 'color',
      color: '#ff0000',
    });

    store.dispatch(undo());

    const restoredSlide = getState().presentation?.slides.find(
      (slide) => slide.id === slideId,
    );
    expect(restoredSlide?.background).toEqual(originalBackground);
  });

  it('groups dragged objects into a single history entry', () => {
    const slideId = getState().presentation?.activeSlideId as string;
    const slide = getState().presentation?.slides.find(
      (item) => item.id === slideId,
    );
    const object = slide?.objects[0];
    expect(object).toBeTruthy();

    store.dispatch(beginHistory());
    store.dispatch(
      moveObjects({
        slideId,
        changes: [
          { objectId: object?.id as string, x: 10, y: 20 },
          { objectId: object?.id as string, x: 30, y: 40 },
        ],
      }),
    );

    expect(getState().past).toHaveLength(1);

    store.dispatch(undo());

    const restoredObject = getState()
      .presentation?.slides.find((item) => item.id === slideId)
      ?.objects.find((item) => item.id === object?.id);
    expect(restoredObject?.x).toBe(object?.x);
    expect(restoredObject?.y).toBe(object?.y);
  });

  it('does not record navigation or selection in history', () => {
    const secondSlideId = getState().presentation?.slides[1]?.id as string;

    store.dispatch(setActiveSlide(secondSlideId));

    expect(getState().presentation?.activeSlideId).toBe(secondSlideId);
    expect(getState().canUndo).toBe(false);
  });

  it('removes slides and updates the active slide', () => {
    const firstSlideId = getState().presentation?.slides[0]?.id as string;

    store.dispatch(removeSlides({ slideIds: [firstSlideId] }));

    const state = getState();
    expect(state.presentation?.slides).toHaveLength(2);
    expect(state.presentation?.slides.some((slide) => slide.id === firstSlideId))
      .toBe(false);
    expect(state.presentation?.activeSlideId).toBe(
      state.presentation?.slides[0]?.id,
    );
  });

  it('toggles preview mode through the store', () => {
    store.dispatch(setPreviewMode(true));
    expect(getState().isPreviewMode).toBe(true);

    store.dispatch(setPreviewMode(false));
    expect(getState().isPreviewMode).toBe(false);
  });
});
