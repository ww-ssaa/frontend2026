import { useEffect } from 'react';
import type { Presentation } from '../types/presentation.js';
import { useAppDispatch } from '../store/hooks.js';
import { setActiveSlide, setPreviewMode } from '../store/slices/presentationSlice.js';
import SlidePreview from './SlidePreview.js';
import Button from './Button.js';

interface PreviewOverlayProps {
  presentation: Presentation;
  onClose?: () => void;
}

function PreviewOverlay({ presentation, onClose }: PreviewOverlayProps) {
  const dispatch = useAppDispatch();
  const activeIndex = presentation.slides.findIndex((slide) => slide.id === presentation.activeSlideId);
  const activeSlide = presentation.slides[activeIndex];

  function closePreview() {
    if (onClose) onClose();
    else dispatch(setPreviewMode(false));
  }
  function goTo(index: number) {
    const slide = presentation.slides[index];
    if (slide) dispatch(setActiveSlide(slide.id));
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') closePreview();
      if (event.key === 'ArrowLeft' && activeIndex > 0) goTo(activeIndex - 1);
      if (event.key === 'ArrowRight' && activeIndex < presentation.slides.length - 1) goTo(activeIndex + 1);
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, presentation.slides, onClose]);

  if (!activeSlide) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: '#222', color: '#fff', zIndex: 1000, padding: '30px', display: 'flex', flexDirection: 'column', alignItems: 'center', overflowY: 'auto' }}>
      <Button onClick={closePreview}>Закрыть предпросмотр</Button>
      <h2>{presentation.name}</h2>
      <p>Слайд {activeIndex + 1} из {presentation.slides.length}</p>
      <SlidePreview slide={activeSlide} selectedObjectIds={[]} onSelectObject={() => {}} onBlankClick={() => {}} />
      <div style={{ display: 'flex', gap: '15px', marginTop: '20px' }}>
        <Button onClick={() => goTo(activeIndex - 1)} disabled={activeIndex === 0}>Назад</Button>
        <Button onClick={() => goTo(activeIndex + 1)} disabled={activeIndex === presentation.slides.length - 1}>Вперёд</Button>
      </div>
      <p>Для переключения также можно использовать стрелки клавиатуры.</p>
    </div>
  );
}

export default PreviewOverlay;
