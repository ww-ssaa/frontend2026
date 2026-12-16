import { useAppDispatch } from '../store/hooks.js';
import {
  addSlide,
  addImageObject,
  updatePresentationName,
  setPreviewMode,
} from '../store/slices/presentationSlice.js';
import type { Presentation } from '../types/presentation.js';
import usePdfExport from '../hooks/usePdfExport.js';
import Button from './Button.js';
import TextInput from './TextInput.js';
import styles from './Toolbar.module.css';

interface ToolbarProps {
  presentation: Presentation;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
}

function Toolbar({ presentation, canUndo, canRedo, onUndo, onRedo }: ToolbarProps) {
  const dispatch = useAppDispatch();
  const { exportToPdf } = usePdfExport();

  function handleAddImage() {
    const imageUrl = window.prompt('Введите URL изображения');
    const slideId = presentation.activeSlideId;
    if (!imageUrl || !slideId) return;
    dispatch(addImageObject({ slideId, imageUrl, x: 50, y: 50, width: 300, height: 200 }));
  }

  function handleSave() {
    const blob = new Blob([JSON.stringify(presentation, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'presentation.json';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className={styles.toolbar}>
      <TextInput className={styles.nameInput} value={presentation.name}
        onChange={(event) => dispatch(updatePresentationName(event.target.value))}
        aria-label="Название презентации" />
      <button className={styles.button} onClick={onUndo} disabled={!canUndo} type="button">↩ Отменить</button>
      <button className={styles.button} onClick={onRedo} disabled={!canRedo} type="button">↪ Повторить</button>
      <Button className={styles.button} onClick={() => dispatch(addSlide({ slideName: 'Новый слайд' }))}>Добавить слайд</Button>
      <Button className={styles.button} onClick={handleAddImage}>Добавить изображение</Button>
      <Button className={styles.button} onClick={handleSave}>Сохранить</Button>
      <Button className={styles.button} onClick={() => void exportToPdf(presentation)}>Экспорт PDF</Button>
      <Button className={styles.button} onClick={() => dispatch(setPreviewMode(true))}>Предпросмотр</Button>
    </div>
  );
}

export default Toolbar;
