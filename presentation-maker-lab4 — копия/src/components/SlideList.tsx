import type { Presentation } from '../types/presentation.js';
import { useAppDispatch } from '../store/hooks.js';
import { setActiveSlide, removeSlides } from '../store/slices/presentationSlice.js';
import Button from './Button.js';
import styles from './SlideList.module.css';

interface SlideListProps { presentation: Presentation }

function SlideList({ presentation }: SlideListProps) {
  const dispatch = useAppDispatch();

  function getBackgroundStyle(slide: Presentation['slides'][number]): React.CSSProperties {
    switch (slide.background.type) {
      case 'none': return { backgroundColor: '#ffffff' };
      case 'color': return { backgroundColor: slide.background.color };
      case 'image': return { backgroundImage: `url("${slide.background.imageUrl}")`, backgroundSize: 'cover', backgroundPosition: 'center' };
      case 'gradient': return { background: `linear-gradient(${slide.background.angle}deg, ${slide.background.colors.join(', ')})` };
    }
  }

  function handleDeleteSlide(slideId: string) {
    if (presentation.slides.length > 1) dispatch(removeSlides({ slideIds: [slideId] }));
  }

  return (
    <div className={styles.slideList}>
      <h2 className={styles.title}>Слайды</h2>
      <div className={styles.list}>
        {presentation.slides.map((slide, index) => (
          <div key={slide.id} onContextMenu={(event) => {
            event.preventDefault();
            if (window.confirm(`Удалить слайд «${slide.name}»?`)) handleDeleteSlide(slide.id);
          }}>
            <button className={`${styles.slide} ${slide.id === presentation.activeSlideId ? styles.active : ''}`}
              onClick={() => dispatch(setActiveSlide(slide.id))}>
              <div className={styles.thumbnail} style={getBackgroundStyle(slide)}>
                {slide.objects.map((object) => {
                  const scale = 0.2;
                  const objectStyle: React.CSSProperties = { position: 'absolute', left: object.x * scale, top: object.y * scale, width: object.width * scale, height: object.height * scale, overflow: 'hidden' };
                  if (object.type === 'image') return <img key={object.id} src={object.imageUrl} alt="" style={{ ...objectStyle, objectFit: 'contain' }} />;
                  return <div key={object.id} style={{ ...objectStyle, fontSize: Math.max(5, object.fontSize * scale), fontFamily: object.fontFamily, color: object.fontColor, whiteSpace: 'pre-wrap' }}>{object.content}</div>;
                })}
              </div>
              {index + 1}. {slide.name}
            </button>
            <Button onClick={() => handleDeleteSlide(slide.id)} disabled={presentation.slides.length === 1}>Удалить</Button>
          </div>
        ))}
      </div>
      <p>Для удаления слайда также можно нажать правой кнопкой мыши.</p>
    </div>
  );
}

export default SlideList;
