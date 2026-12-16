
import type { MouseEvent } from 'react';
import type { SlideObject as SlideObjectType } from '../types/objects.js';
import styles from './SlideObject.module.css';

interface SlideObjectProps {
  object: SlideObjectType;
  isSelected: boolean;
  onSelect: (objectId: string, shiftKey: boolean) => void;
  onMouseDown?: (
    objectId: string,
    event: MouseEvent<HTMLDivElement>
  ) => void;
  onResizeStart?: (
    objectId: string,
    event: MouseEvent<HTMLDivElement>
  ) => void;
}

function SlideObject({
  object,
  isSelected,
  onSelect,
  onMouseDown,
  onResizeStart,
}: SlideObjectProps) {
  const objectStyle = {
    left: object.x,
    top: object.y,
    width: object.width,
    height: object.height,
    outline: isSelected ? '2px solid #2563eb' : 'none',
    cursor: 'move',
  };

  function handleClick(event: MouseEvent<HTMLDivElement>) {
    event.stopPropagation();

    if (!isSelected || event.shiftKey) {
      onSelect(object.id, event.shiftKey);
    }
  }

  function handleMouseDown(event: MouseEvent<HTMLDivElement>) {
    onMouseDown?.(object.id, event);
  }

  function handleResizeMouseDown(event: MouseEvent<HTMLDivElement>) {
    onResizeStart?.(object.id, event);
  }

  return (
    <div
      className={styles.object}
      style={objectStyle}
      onClick={handleClick}
      onMouseDown={handleMouseDown}
    >
      {object.type === 'text' ? (
        <div
          className={styles.textObject}
          style={{
            fontFamily: object.fontFamily,
            fontSize: object.fontSize,
            color: object.fontColor,
          }}
        >
          {object.content}
        </div>
      ) : (
        <img
          className={styles.imageObject}
          src={object.imageUrl}
          alt="Изображение на слайде"
          draggable={false}
        />
      )}

      {isSelected && (
        <div
          className={styles.resizeHandle}
          onMouseDown={handleResizeMouseDown}
          onClick={(event) => event.stopPropagation()}
        />
      )}
    </div>
  );
}

export default SlideObject;
