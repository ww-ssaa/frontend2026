import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Presentation } from '../../types/presentation.js';
import type { Slide } from '../../types/slide.js';
import {
  addSlide as addSlideFn,
  removeSlides as removeSlidesFn,
  moveSlide as moveSlideFn,
  setActiveSlide as setActiveSlideFn,
  duplicateSlide as duplicateSlideFn,
} from '../../functions/slide.js';
import { updatePresentationName as updatePresentationNameFn } from '../../functions/presentation.js';
import {
  addTextObject as addTextObjectFn,
  addImageObject as addImageObjectFn,
  removeObject as removeObjectFn,
  moveObject as moveObjectFn,
  resizeObject as resizeObjectFn,
  updateTextObjectStyle as updateTextObjectStyleFn,
} from '../../functions/objects.js';
import {
  setSlideBackgroundColor as setSlideBackgroundColorFn,
  setSlideBackgroundImage as setSlideBackgroundImageFn,
  setSlideBackgroundGradient as setSlideBackgroundGradientFn,
  clearSlideBackground as clearSlideBackgroundFn,
} from '../../functions/slide.js';

export interface PresentationState {
  presentation: Presentation | null;
  selectedObjectIds: string[];
  isPreviewMode: boolean;
  past: Presentation[];
  future: Presentation[];
  canUndo: boolean;
  canRedo: boolean;
}

const initialState: PresentationState = {
  presentation: null,
  selectedObjectIds: [],
  isPreviewMode: false,
  past: [],
  future: [],
  canUndo: false,
  canRedo: false,
};

function rememberCurrent(state: PresentationState) {
  if (!state.presentation) return;
  state.past.push(state.presentation);
  state.future = [];
  state.canUndo = true;
  state.canRedo = false;
}

function updateSlideInPresentation(
  presentation: Presentation,
  slideId: string,
  updater: (slide: Slide) => Slide,
): Presentation {
  return {
    ...presentation,
    slides: presentation.slides.map((slide) =>
      slide.id === slideId ? updater(slide) : slide,
    ),
  };
}

const presentationSlice = createSlice({
  name: 'presentation',
  initialState,
  reducers: {
    beginHistory: (state) => {
      rememberCurrent(state);
    },
    setPresentation: (state, action: PayloadAction<Presentation>) => {
      state.presentation = action.payload;
      state.selectedObjectIds = [];
      state.isPreviewMode = false;
      state.past = [];
      state.future = [];
      state.canUndo = false;
      state.canRedo = false;
    },
    setActiveSlide: (state, action: PayloadAction<string>) => {
      if (!state.presentation) return;
      const next = setActiveSlideFn(state.presentation, action.payload);
      if (next !== state.presentation) {
        state.presentation = next;
        state.selectedObjectIds = [];
      }
    },
    setSelectedObjectIds: (state, action: PayloadAction<string[]>) => {
      state.selectedObjectIds = action.payload;
    },
    toggleSelectObject: (state, action: PayloadAction<string>) => {
      const index = state.selectedObjectIds.indexOf(action.payload);
      if (index === -1) state.selectedObjectIds.push(action.payload);
      else state.selectedObjectIds.splice(index, 1);
    },
    clearSelection: (state) => {
      state.selectedObjectIds = [];
    },
    setPreviewMode: (state, action: PayloadAction<boolean>) => {
      state.isPreviewMode = action.payload;
    },
    addSlide: (state, action: PayloadAction<{ slideName?: string } | undefined>) => {
      if (!state.presentation) return;
      rememberCurrent(state);
      state.presentation = addSlideFn(state.presentation, action.payload?.slideName);
      state.presentation.activeSlideId = state.presentation.slides[state.presentation.slides.length - 1]?.id ?? null;
      state.selectedObjectIds = [];
    },
    removeSlides: (state, action: PayloadAction<{ slideIds: string[] }>) => {
      if (!state.presentation) return;
      const next = removeSlidesFn(state.presentation, action.payload.slideIds);
      if (next !== state.presentation) {
        rememberCurrent(state);
        state.presentation = next;
        state.selectedObjectIds = [];
      }
    },
    moveSlide: (state, action: PayloadAction<{ slideId: string; newIndex: number }>) => {
      if (!state.presentation) return;
      const next = moveSlideFn(state.presentation, action.payload.slideId, action.payload.newIndex);
      if (next !== state.presentation) {
        rememberCurrent(state);
        state.presentation = next;
      }
    },
    duplicateSlide: (state, action: PayloadAction<{ slideId: string }>) => {
      if (!state.presentation) return;
      const next = duplicateSlideFn(state.presentation, action.payload.slideId);
      if (next !== state.presentation) {
        rememberCurrent(state);
        state.presentation = next;
      }
    },
    updatePresentationName: (state, action: PayloadAction<string>) => {
      if (!state.presentation || state.presentation.name === action.payload) return;
      rememberCurrent(state);
      state.presentation = updatePresentationNameFn(state.presentation, action.payload);
    },
    addTextObject: (state, action: PayloadAction<{
      slideId: string; content: string; x: number; y: number; width: number; height: number;
      fontFamily: string; fontSize: number; fontColor: string;
    }>) => {
      if (!state.presentation) return;
      const p = action.payload;
      rememberCurrent(state);
      state.presentation = updateSlideInPresentation(state.presentation, p.slideId, (slide) =>
        addTextObjectFn(slide, p.content, p.x, p.y, p.width, p.height, p.fontFamily, p.fontSize, p.fontColor),
      );
    },
    addImageObject: (state, action: PayloadAction<{
      slideId: string; imageUrl: string; x: number; y: number; width: number; height: number;
    }>) => {
      if (!state.presentation) return;
      const p = action.payload;
      rememberCurrent(state);
      state.presentation = updateSlideInPresentation(state.presentation, p.slideId, (slide) =>
        addImageObjectFn(slide, p.imageUrl, p.x, p.y, p.width, p.height),
      );
    },
    removeObjects: (state, action: PayloadAction<{ slideId: string; objectIds: string[] }>) => {
      if (!state.presentation || action.payload.objectIds.length === 0) return;
      rememberCurrent(state);
      state.presentation = updateSlideInPresentation(state.presentation, action.payload.slideId, (slide) =>
        action.payload.objectIds.reduce((current, id) => removeObjectFn(current, id), slide),
      );
      state.selectedObjectIds = [];
    },
    moveObjects: (state, action: PayloadAction<{
      slideId: string; changes: { objectId: string; x: number; y: number }[];
    }>) => {
      if (!state.presentation || action.payload.changes.length === 0) return;
      const slide = state.presentation.slides.find((item) => item.id === action.payload.slideId);
      if (!slide) return;
      state.presentation = updateSlideInPresentation(state.presentation, action.payload.slideId, (current) =>
        action.payload.changes.reduce(
          (updated, change) => moveObjectFn(updated, change.objectId, change.x, change.y),
          current,
        ),
      );
    },
    resizeObject: (state, action: PayloadAction<{
      slideId: string; objectId: string; width: number; height: number;
    }>) => {
      if (!state.presentation) return;
      const p = action.payload;
      const slide = state.presentation.slides.find((item) => item.id === p.slideId);
      const object = slide?.objects.find((item) => item.id === p.objectId);
      if (!object || (object.width === p.width && object.height === p.height)) return;
      state.presentation = updateSlideInPresentation(state.presentation, p.slideId, (current) =>
        resizeObjectFn(current, p.objectId, p.width, p.height),
      );
    },
    updateTextObjectStyle: (state, action: PayloadAction<{
      slideId: string; objectId: string; fontFamily: string; fontSize: number; fontColor: string;
    }>) => {
      if (!state.presentation) return;
      const p = action.payload;
      const slide = state.presentation.slides.find((item) => item.id === p.slideId);
      const object = slide?.objects.find((item) => item.id === p.objectId);
      if (!object || object.type !== 'text') return;
      if (object.fontFamily === p.fontFamily && object.fontSize === p.fontSize && object.fontColor === p.fontColor) return;
      rememberCurrent(state);
      state.presentation = updateSlideInPresentation(state.presentation, p.slideId, (current) =>
        updateTextObjectStyleFn(current, p.objectId, p.fontFamily, p.fontSize, p.fontColor),
      );
    },
    setSlideBackgroundColor: (state, action: PayloadAction<{ slideId: string; color: string }>) => {
      if (!state.presentation) return;
      const p = action.payload;
      rememberCurrent(state);
      state.presentation = updateSlideInPresentation(state.presentation, p.slideId, (slide) =>
        setSlideBackgroundColorFn(slide, p.color),
      );
    },
    setSlideBackgroundImage: (state, action: PayloadAction<{ slideId: string; imageUrl: string }>) => {
      if (!state.presentation) return;
      const p = action.payload;
      rememberCurrent(state);
      state.presentation = updateSlideInPresentation(state.presentation, p.slideId, (slide) =>
        setSlideBackgroundImageFn(slide, p.imageUrl),
      );
    },
    setSlideBackgroundGradient: (state, action: PayloadAction<{ slideId: string; colors: string[]; angle?: number }>) => {
      if (!state.presentation) return;
      const p = action.payload;
      rememberCurrent(state);
      state.presentation = updateSlideInPresentation(state.presentation, p.slideId, (slide) =>
        setSlideBackgroundGradientFn(slide, p.colors, p.angle),
      );
    },
    clearSlideBackground: (state, action: PayloadAction<{ slideId: string }>) => {
      if (!state.presentation) return;
      rememberCurrent(state);
      state.presentation = updateSlideInPresentation(state.presentation, action.payload.slideId, clearSlideBackgroundFn);
    },
    undo: (state) => {
      if (!state.presentation || state.past.length === 0) return;
      const previous = state.past.pop();
      if (!previous) return;
      state.future.unshift(state.presentation);
      state.presentation = previous;
      state.selectedObjectIds = [];
      state.canUndo = state.past.length > 0;
      state.canRedo = true;
    },
    redo: (state) => {
      if (!state.presentation || state.future.length === 0) return;
      const next = state.future.shift();
      if (!next) return;
      state.past.push(state.presentation);
      state.presentation = next;
      state.selectedObjectIds = [];
      state.canUndo = true;
      state.canRedo = state.future.length > 0;
    },
    clearHistory: (state) => {
      state.past = [];
      state.future = [];
      state.canUndo = false;
      state.canRedo = false;
    },
  },
});

export const {
  beginHistory, setPresentation, setActiveSlide, setSelectedObjectIds, toggleSelectObject, clearSelection,
  setPreviewMode, addSlide, removeSlides, moveSlide, duplicateSlide, updatePresentationName,
  addTextObject, addImageObject, removeObjects, moveObjects, resizeObject, updateTextObjectStyle,
  setSlideBackgroundColor, setSlideBackgroundImage, setSlideBackgroundGradient,
  clearSlideBackground, undo, redo, clearHistory,
} = presentationSlice.actions;

export default presentationSlice.reducer;
