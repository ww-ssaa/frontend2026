
import type { MouseEvent } from 'react';
import type { Slide } from '../types/slide.js';
import SlideObject from './SlideObject.js';
import styles from './SlidePreview.module.css';

interface SlidePreviewProps {
  slide: Slide;
  selectedObjectIds: string[];
  onSelectObject: (objectId: string, shiftKey: boolean) => void;
  onObjectMouseDown?: (
    objectId: string,
    event: MouseEvent<HTMLDivElement>
  ) => void;
  onResizeStart?: (
    objectId: string,
    event: MouseEvent<HTMLDivElement>
  ) => void;
  onBlankClick: () => void;
}

function SlidePreview({
  slide,
  selectedObjectIds,
  onSelectObject,
  onObjectMouseDown,
  onResizeStart,
  onBlankClick,
}: SlidePreviewProps) {
  let backgroundStyle: React.CSSProperties;

  switch (slide.background.type) {
    case 'none':
      backgroundStyle = {
        backgroundColor: '#ffffff',
      };
      break;

    case 'color':
      backgroundStyle = {
        backgroundColor: slide.background.color,
      };
      break;

    case 'image':
      backgroundStyle = {
        backgroundImage: `url("${slide.background.imageUrl}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      };
      break;

    case 'gradient':
      backgroundStyle = {
        background: `linear-gradient(${slide.background.angle}deg, ${slide.background.colors.join(', ')})`,
      };
      break;
  }

  return (
    <div
      className={styles.preview}
      style={backgroundStyle}
      onClick={onBlankClick}
    >
      {slide.objects.map((object) => (
        <SlideObject
          key={object.id}
          object={object}
          isSelected={selectedObjectIds.includes(object.id)}
          onSelect={onSelectObject}
          onMouseDown={onObjectMouseDown}
          onResizeStart={onResizeStart}
        />
      ))}
    </div>
  );
}

export default SlidePreview;
