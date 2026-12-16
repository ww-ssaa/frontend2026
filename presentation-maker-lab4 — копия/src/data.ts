import {
  createPresentation,
  addSlide,
  setSlideBackgroundColor,
  addTextObject,
} from './index.js';

import type { Presentation } from './types/presentation.js';

export function createTestPresentation(): Presentation {
  let presentation = createPresentation('Моя презентация');

  let slide1 = presentation.slides[0];
  slide1 = setSlideBackgroundColor(slide1, '#87CEEB');
  slide1 = addTextObject(
    slide1,
    'Добро пожаловать!',
    100, 100, 400, 80,
    'Arial', 32, '#000000'
  );

  presentation = {
    ...presentation,
    slides: [slide1],
  };

  presentation = addSlide(presentation, 'Список');
  let slide2 = presentation.slides[1];

  slide2 = addTextObject(
    slide2,
    'Первый пункт\nВторой пункт\nТретий пункт',
    50, 50, 500, 200,
    'Arial', 24, '#333333'
  );

  presentation = {
    ...presentation,
    slides: presentation.slides.map((slide, index) =>
      index === 1 ? slide2 : slide
    ),
  };

  presentation = addSlide(presentation, 'Заключение');
  let slide3 = presentation.slides[2];

  slide3 = addTextObject(
    slide3,
    'Спасибо за внимание!',
    100, 100, 400, 80,
    'Arial', 32, '#000000'
  );

  presentation = {
    ...presentation,
    slides: presentation.slides.map((slide, index) =>
      index === 2 ? slide3 : slide
    ),
  };

  return presentation;
}