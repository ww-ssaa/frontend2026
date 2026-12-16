import type { RootState } from '../index.js';
import type { Slide } from '../../types/slide.js';
import type { SlideObject } from '../../types/objects.js';

export const getPresentation = (state: RootState) => state.presentation.presentation;
export const getSelectedObjectIds = (state: RootState) => state.presentation.selectedObjectIds;
export const getIsPreviewMode = (state: RootState) => state.presentation.isPreviewMode;
export const getCanUndo = (state: RootState) => state.presentation.canUndo;
export const getCanRedo = (state: RootState) => state.presentation.canRedo;

export const getActiveSlide = (state: RootState): Slide | null => {
  const presentation = state.presentation.presentation;
  const activeSlideId = presentation?.activeSlideId;
  if (!presentation || !activeSlideId) return null;
  return presentation.slides.find((slide) => slide.id === activeSlideId) ?? null;
};

export const getSelectedObjects = (state: RootState): SlideObject[] => {
  const slide = getActiveSlide(state);
  if (!slide) return [];
  const selectedIds = state.presentation.selectedObjectIds;
  return slide.objects.filter((object) => selectedIds.includes(object.id));
};
