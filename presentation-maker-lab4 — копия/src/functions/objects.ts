import type { Slide } from '../types/slide.js';
import type {
  SlideObject,
  TextObject,
  ImageObject,
} from '../types/objects.js';

function generateId(): string {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 8);
  return `${timestamp}-${randomPart}`;
}

function addTextObject(
  slide: Slide,
  content: string,
  x: number,
  y: number,
  width: number,
  height: number,
  fontFamily: string,
  fontSize: number,
  fontColor: string,
): Slide {
  const textObject: TextObject = {
    id: generateId(),
    type: 'text',
    content,
    x,
    y,
    width,
    height,
    fontFamily,
    fontSize,
    fontColor,
  };

  return {
    ...slide,
    objects: [...slide.objects, textObject],
  };
}

function addImageObject(
  slide: Slide,
  imageUrl: string,
  x: number,
  y: number,
  width: number,
  height: number,
): Slide {
  const imageObject: ImageObject = {
    id: generateId(),
    type: 'image',
    imageUrl,
    x,
    y,
    width,
    height,
  };

  return {
    ...slide,
    objects: [...slide.objects, imageObject],
  };
}

function removeObject(slide: Slide, objectId: string): Slide {
  return {
    ...slide,
    objects: slide.objects.filter((object) => object.id !== objectId),
  };
}

function moveObject(
  slide: Slide,
  objectId: string,
  newX: number,
  newY: number,
): Slide {
  return updateObject(slide, objectId, (object) => ({
    ...object,
    x: newX,
    y: newY,
  }));
}

function resizeObject(
  slide: Slide,
  objectId: string,
  newWidth: number,
  newHeight: number,
): Slide {
  return updateObject(slide, objectId, (object) => ({
    ...object,
    width: newWidth,
    height: newHeight,
  }));
}

function updateTextObjectStyle(
  slide: Slide,
  objectId: string,
  fontFamily: string,
  fontSize: number,
  fontColor: string,
): Slide {
  return updateObject(slide, objectId, (object) => {
    if (object.type !== 'text') {
      return object;
    }

    return {
      ...object,
      fontFamily,
      fontSize,
      fontColor,
    };
  });
}

function updateObject(
  slide: Slide,
  objectId: string,
  updater: (object: SlideObject) => SlideObject,
): Slide {
  return {
    ...slide,
    objects: slide.objects.map((object) =>
      object.id === objectId ? updater(object) : object,
    ),
  };
}

export {
  addTextObject,
  addImageObject,
  removeObject,
  moveObject,
  resizeObject,
  updateTextObjectStyle,
};