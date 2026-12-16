import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import type { Presentation } from '../types/presentation.js';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '../store/hooks.js';
import {
  addTextObject, addImageObject, updateTextObjectStyle,
  setSlideBackgroundColor, setSlideBackgroundImage,
  setSlideBackgroundGradient, clearSlideBackground,
} from '../store/slices/presentationSlice.js';
import { getSelectedObjectIds } from '../store/slices/selectors.js';
import Button from './Button.js';
import styles from './SlideProperties.module.css';

interface SlidePropertiesProps { presentation: Presentation }

function SlideProperties({ presentation }: SlidePropertiesProps) {
  const dispatch = useAppDispatch();
  const selectedObjectIds = useSelector(getSelectedObjectIds);
  const [fontFamily, setFontFamily] = useState('Arial');
  const [fontSize, setFontSize] = useState(24);
  const [fontColor, setFontColor] = useState('#000000');
  const [showBackgroundPanel, setShowBackgroundPanel] = useState(true);
  const [gradientColor1, setGradientColor1] = useState('#667eea');
  const [gradientColor2, setGradientColor2] = useState('#764ba2');
  const [gradientAngle, setGradientAngle] = useState(45);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const backgroundInputRef = useRef<HTMLInputElement>(null);

  const activeSlide = presentation.slides.find((slide) => slide.id === presentation.activeSlideId);
  const selectedObject = activeSlide && selectedObjectIds.length === 1
    ? activeSlide.objects.find((object) => object.id === selectedObjectIds[0]) : undefined;
  const selectedTextObject = selectedObject?.type === 'text' ? selectedObject : undefined;

  useEffect(() => {
    if (selectedTextObject) {
      setFontFamily(selectedTextObject.fontFamily);
      setFontSize(selectedTextObject.fontSize);
      setFontColor(selectedTextObject.fontColor);
    }
  }, [selectedTextObject]);

  const handleImageChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    const slideId = presentation.activeSlideId;
    if (!file || !slideId) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      dispatch(addImageObject({ slideId, imageUrl: reader.result, x: 200, y: 150, width: 300, height: 200 }));
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  }, [dispatch, presentation.activeSlideId]);

  const handleBackgroundImageChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    const slideId = presentation.activeSlideId;
    if (!file || !slideId) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      dispatch(setSlideBackgroundImage({ slideId, imageUrl: reader.result }));
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  }, [dispatch, presentation.activeSlideId]);

  if (!activeSlide) return <div>Сначала выберите слайд</div>;
  const activeSlideId = activeSlide.id;

  function handleColorChange(event: ChangeEvent<HTMLInputElement>) {
    dispatch(setSlideBackgroundColor({ slideId: activeSlideId, color: event.target.value }));
  }

  function handleAddText() {
    dispatch(addTextObject({ slideId: activeSlideId, content: 'Новый текст', x: 50, y: 50, width: 300, height: 60, fontFamily: 'Arial', fontSize: 24, fontColor: '#000000' }));
  }

  function applyTextStyle(nextFontFamily: string, nextFontSize: number, nextFontColor: string) {
    if (!selectedTextObject) return;
    dispatch(updateTextObjectStyle({ slideId: activeSlideId, objectId: selectedTextObject.id, fontFamily: nextFontFamily, fontSize: nextFontSize, fontColor: nextFontColor }));
  }

  function handleFontFamilyChange(event: ChangeEvent<HTMLSelectElement>) {
    const value = event.target.value; setFontFamily(value); applyTextStyle(value, fontSize, fontColor);
  }
  function handleFontSizeChange(event: ChangeEvent<HTMLInputElement>) {
    const value = Number(event.target.value);
    if (!Number.isFinite(value)) return;
    const nextSize = Math.min(200, Math.max(8, value));
    setFontSize(nextSize); applyTextStyle(fontFamily, nextSize, fontColor);
  }
  function handleFontColorChange(event: ChangeEvent<HTMLInputElement>) {
    const value = event.target.value; setFontColor(value); applyTextStyle(fontFamily, fontSize, value);
  }
  function changeFontSize(amount: number) {
    const nextSize = Math.min(200, Math.max(8, fontSize + amount));
    setFontSize(nextSize); applyTextStyle(fontFamily, nextSize, fontColor);
  }
  function handleGradientChange() {
    dispatch(setSlideBackgroundGradient({ slideId: activeSlideId, colors: [gradientColor1, gradientColor2], angle: gradientAngle }));
  }
  function handleClearBackground() { dispatch(clearSlideBackground({ slideId: activeSlideId })); }

  const backgroundVisible = selectedObjectIds.length === 0 && showBackgroundPanel;

  return (
    <div className={styles.properties}>
      <h2 className={styles.title}>Свойства слайда</h2>
      {selectedTextObject && (
        <div className={styles.textSettings}>
          <h3>Свойства текста</h3>
          <label className={styles.label}>Шрифт:
            <select className={styles.select} value={fontFamily} onChange={handleFontFamilyChange}>
              <option value="Arial">Arial</option><option value="Verdana">Verdana</option><option value="Tahoma">Tahoma</option><option value="Georgia">Georgia</option><option value="Times New Roman">Times New Roman</option><option value="Courier New">Courier New</option>
            </select>
          </label>
          <label className={styles.label}>Размер шрифта:
            <div className={styles.fontSizeControls}>
              <button type="button" onClick={() => changeFontSize(-1)} disabled={fontSize <= 8}>−</button>
              <input className={styles.fontSizeInput} type="number" min="8" max="200" value={fontSize} onChange={handleFontSizeChange} />
              <button type="button" onClick={() => changeFontSize(1)} disabled={fontSize >= 200}>+</button>
            </div>
          </label>
          <label className={styles.label}>Цвет текста:
            <input className={styles.colorInput} type="color" value={fontColor} onChange={handleFontColorChange} />
          </label>
        </div>
      )}
      {selectedObjectIds.length === 0 && (
        <div>
          <Button onClick={() => setShowBackgroundPanel((visible) => !visible)}>{showBackgroundPanel ? 'Скрыть настройки фона' : 'Настроить фон'}</Button>
          {backgroundVisible && (
            <div className={styles.textSettings}>
              <h3>Настройки фона</h3>
              <label className={styles.label}>Сплошной цвет:
                <input className={styles.colorInput} type="color" value={activeSlide.background.type === 'color' ? activeSlide.background.color : '#ffffff'} onChange={handleColorChange} />
              </label>
              <div className={styles.label}><span>Фоновое изображение:</span><Button onClick={() => backgroundInputRef.current?.click()}>Добавить фоновое изображение</Button></div>
              <h3>Градиент</h3>
              <label className={styles.label}>Первый цвет:<input className={styles.colorInput} type="color" value={gradientColor1} onChange={(event) => setGradientColor1(event.target.value)} /></label>
              <label className={styles.label}>Второй цвет:<input className={styles.colorInput} type="color" value={gradientColor2} onChange={(event) => setGradientColor2(event.target.value)} /></label>
              <label className={styles.label}>Угол градиента: {gradientAngle}°<input type="range" min="0" max="360" value={gradientAngle} onChange={(event) => setGradientAngle(Number(event.target.value))} /></label>
              <Button onClick={handleGradientChange}>Применить градиент</Button>
              <Button onClick={handleClearBackground}>Убрать фон</Button>
            </div>
          )}
        </div>
      )}
      <input ref={imageInputRef} type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
      <input ref={backgroundInputRef} type="file" accept="image/*" onChange={handleBackgroundImageChange} style={{ display: 'none' }} />
      <div className={styles.actions}><Button onClick={handleAddText}>Добавить текст</Button><Button onClick={() => imageInputRef.current?.click()}>Добавить изображение</Button></div>
    </div>
  );
}

export default SlideProperties;
