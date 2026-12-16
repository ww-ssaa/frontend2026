import { useEffect, useRef } from 'react';
import type { MouseEvent } from 'react';
import type { Presentation } from '../types/presentation.js';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '../store/hooks.js';
import {
  beginHistory, setSelectedObjectIds, removeObjects, moveObjects, resizeObject,
} from '../store/slices/presentationSlice.js';
import { getSelectedObjectIds } from '../store/slices/selectors.js';
import SlidePreview from './SlidePreview.js';
import styles from './Workspace.module.css';

interface DragData {
  slideId: string; startX: number; startY: number; scaleX: number; scaleY: number;
  positions: { id: string; x: number; y: number }[]; historyStarted: boolean;
}
interface ResizeData {
  slideId: string; objectId: string; startX: number; startY: number;
  startWidth: number; startHeight: number; scaleX: number; scaleY: number;
  historyStarted: boolean;
}
interface WorkspaceProps { presentation: Presentation }

function Workspace({ presentation }: WorkspaceProps) {
  const dispatch = useAppDispatch();
  const selectedObjectIds = useSelector(getSelectedObjectIds);
  const dragData = useRef<DragData | null>(null);
  const resizeData = useRef<ResizeData | null>(null);
  const activeSlide = presentation.slides.find((slide) => slide.id === presentation.activeSlideId);

  function handleSelectObject(objectId: string, shiftKey: boolean) {
    if (shiftKey) {
      dispatch(setSelectedObjectIds(selectedObjectIds.includes(objectId)
        ? selectedObjectIds.filter((id) => id !== objectId)
        : [...selectedObjectIds, objectId]));
    } else {
      dispatch(setSelectedObjectIds([objectId]));
    }
  }

  function handleObjectMouseDown(objectId: string, event: MouseEvent<HTMLDivElement>) {
    if (!activeSlide || event.button !== 0) return;
    event.preventDefault();
    let idsToMove = selectedObjectIds;
    if (event.shiftKey) {
      if (!selectedObjectIds.includes(objectId)) {
        idsToMove = [...selectedObjectIds, objectId];
        dispatch(setSelectedObjectIds(idsToMove));
      }
    } else if (!selectedObjectIds.includes(objectId)) {
      idsToMove = [objectId];
      dispatch(setSelectedObjectIds([objectId]));
    }
    const preview = event.currentTarget.parentElement;
    if (!preview) return;
    const rect = preview.getBoundingClientRect();
    dragData.current = {
      slideId: activeSlide.id, startX: event.clientX, startY: event.clientY,
      scaleX: 600 / rect.width, scaleY: 350 / rect.height,
      positions: activeSlide.objects.filter((object) => idsToMove.includes(object.id)).map((object) => ({ id: object.id, x: object.x, y: object.y })),
      historyStarted: false,
    };
  }

  function handleResizeStart(objectId: string, event: MouseEvent<HTMLDivElement>) {
    if (!activeSlide || event.button !== 0) return;
    event.preventDefault(); event.stopPropagation();
    const object = activeSlide.objects.find((item) => item.id === objectId);
    const preview = event.currentTarget.parentElement?.parentElement;
    if (!object || !preview) return;
    const rect = preview.getBoundingClientRect();
    resizeData.current = {
      slideId: activeSlide.id, objectId, startX: event.clientX, startY: event.clientY,
      startWidth: object.width, startHeight: object.height,
      scaleX: 600 / rect.width, scaleY: 350 / rect.height, historyStarted: false,
    };
    dispatch(setSelectedObjectIds([objectId]));
  }

  useEffect(() => {
    function handleMouseMove(event: globalThis.MouseEvent) {
      const resize = resizeData.current;
      if (resize) {
        const deltaX = (event.clientX - resize.startX) * resize.scaleX;
        const deltaY = (event.clientY - resize.startY) * resize.scaleY;
        const width = Math.max(30, resize.startWidth + deltaX);
        const height = Math.max(30, resize.startHeight + deltaY);
        if (!resize.historyStarted && (deltaX !== 0 || deltaY !== 0)) {
          dispatch(beginHistory()); resize.historyStarted = true;
        }
        if (resize.historyStarted) dispatch(resizeObject({ slideId: resize.slideId, objectId: resize.objectId, width, height }));
        return;
      }
      const drag = dragData.current;
      if (!drag) return;
      const deltaX = (event.clientX - drag.startX) * drag.scaleX;
      const deltaY = (event.clientY - drag.startY) * drag.scaleY;
      if (deltaX === 0 && deltaY === 0) return;
      if (!drag.historyStarted) { dispatch(beginHistory()); drag.historyStarted = true; }
      dispatch(moveObjects({ slideId: drag.slideId, changes: drag.positions.map((position) => ({ objectId: position.id, x: position.x + deltaX, y: position.y + deltaY })) }));
    }
    function handleMouseUp() { dragData.current = null; resizeData.current = null; }
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    return () => { document.removeEventListener('mousemove', handleMouseMove); document.removeEventListener('mouseup', handleMouseUp); };
  }, [dispatch]);

  function handleDeleteObjects() {
    if (!activeSlide || selectedObjectIds.length === 0) return;
    dispatch(removeObjects({ slideId: activeSlide.id, objectIds: selectedObjectIds }));
  }

  useEffect(() => {
    function handleKeyDown(event: globalThis.KeyboardEvent) {
      const target = event.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) return;
      if ((event.key === 'Delete' || event.key === 'Backspace') && selectedObjectIds.length > 0) {
        event.preventDefault(); handleDeleteObjects();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedObjectIds, activeSlide]);

  if (!activeSlide) return <div className={styles.empty}>Выберите слайд</div>;

  return (
    <div className={styles.workspace}>
      <h2 className={styles.title}>Рабочая область</h2>
      <h3>{activeSlide.name}</h3>
      <SlidePreview slide={activeSlide} selectedObjectIds={selectedObjectIds}
        onSelectObject={handleSelectObject} onObjectMouseDown={handleObjectMouseDown}
        onResizeStart={handleResizeStart} onBlankClick={() => dispatch(setSelectedObjectIds([]))} />
      <button onClick={handleDeleteObjects} disabled={selectedObjectIds.length === 0}>Удалить выбранные объекты</button>
    </div>
  );
}

export default Workspace;
