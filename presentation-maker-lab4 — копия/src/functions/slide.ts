import type { Presentation } from '../types/presentation.js';
import type { Slide, Background } from '../types/slide.js';

function generateId(): string {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 8);
  return `${timestamp}-${randomPart}`;
}

function createDefaultSlide(slideName: string): Slide {
  return {
    id: generateId(),
    name: slideName,
    background: { type: 'none' },
    objects: [],
  };
}

function addSlide(
  presentation: Presentation,
  slideName?: string,
): Presentation {
  const newSlide = createDefaultSlide(
    slideName || `Слайд ${presentation.slides.length + 1}`,
  );

  return {
    ...presentation,
    slides: [...presentation.slides, newSlide],
  };
}

function removeSlides(
  presentation: Presentation,
  slideIds: string[],
): Presentation {
  const slides = presentation.slides.filter(
    (slide) => !slideIds.includes(slide.id),
  );

  let activeSlideId = presentation.activeSlideId;

  if (!slides.some((slide) => slide.id === activeSlideId)) {
    activeSlideId = slides[0]?.id ?? null;
  }

  return {
    ...presentation,
    slides,
    activeSlideId,
  };
}

function moveSlide(
  presentation: Presentation,
  slideId: string,
  newIndex: number,
): Presentation {
  const oldIndex = presentation.slides.findIndex(
    (slide) => slide.id === slideId,
  );

  if (
    oldIndex === -1 ||
    newIndex < 0 ||
    newIndex >= presentation.slides.length
  ) {
    return presentation;
  }

  const slides = [...presentation.slides];
  const [slide] = slides.splice(oldIndex, 1);

  if (!slide) {
    return presentation;
  }

  slides.splice(newIndex, 0, slide);

  return {
    ...presentation,
    slides,
  };
}

function setActiveSlide(
  presentation: Presentation,
  slideId: string,
): Presentation {
  if (!presentation.slides.some((slide) => slide.id === slideId)) {
    return presentation;
  }

  return {
    ...presentation,
    activeSlideId: slideId,
  };
}

function duplicateSlide(
  presentation: Presentation,
  slideId: string,
): Presentation {
  const slideToDuplicate = presentation.slides.find(
    (slide) => slide.id === slideId,
  );

  if (!slideToDuplicate) {
    return presentation;
  }

  const duplicatedSlide: Slide = {
    ...slideToDuplicate,
    id: generateId(),
    name: `${slideToDuplicate.name} (копия)`,
    objects: slideToDuplicate.objects.map((object) => ({
      ...object,
      id: generateId(),
    })),
  };

  const slideIndex = presentation.slides.findIndex(
    (slide) => slide.id === slideId,
  );

  const slides = [...presentation.slides];
  slides.splice(slideIndex + 1, 0, duplicatedSlide);

  return {
    ...presentation,
    slides,
  };
}

function setSlideBackgroundColor(slide: Slide, color: string): Slide {
  return {
    ...slide,
    background: {
      type: 'color',
      color,
    },
  };
}

function setSlideBackgroundImage(
  slide: Slide,
  imageUrl: string,
): Slide {
  return {
    ...slide,
    background: {
      type: 'image',
      imageUrl,
    },
  };
}

function setSlideBackgroundGradient(
  slide: Slide,
  colors: string[],
  angle = 0,
): Slide {
  return {
    ...slide,
    background: {
      type: 'gradient',
      colors: [...colors],
      angle,
    },
  };
}

function clearSlideBackground(slide: Slide): Slide {
  return {
    ...slide,
    background: { type: 'none' },
  };
}

export {
  addSlide,
  removeSlides,
  moveSlide,
  setActiveSlide,
  duplicateSlide,
  setSlideBackgroundColor,
  setSlideBackgroundImage,
  setSlideBackgroundGradient,
  clearSlideBackground,
};