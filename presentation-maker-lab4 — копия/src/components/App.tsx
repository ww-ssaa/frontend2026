import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import Toolbar from './Toolbar.js';
import SlideList from './SlideList.js';
import Workspace from './Workspace.js';
import SlideProperties from './SlideProperties.js';
import PreviewOverlay from './PreviewOverlay.js';
import useHistoryUI from '../hooks/useHistoryUI.js';
import { useAppDispatch } from '../store/hooks.js';
import { setPreviewMode } from '../store/slices/presentationSlice.js';
import { getPresentation, getIsPreviewMode } from '../store/slices/selectors.js';
import styles from './App.module.css';

function App() {
  const presentation = useSelector(getPresentation);
  const isPreviewMode = useSelector(getIsPreviewMode);
  const dispatch = useAppDispatch();
  const { canUndo, canRedo, onUndo, onRedo } = useHistoryUI();

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) return;

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        onUndo();
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'y') {
        event.preventDefault();
        onRedo();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onUndo, onRedo]);

  if (!presentation) return <div>Загрузка...</div>;

  if (isPreviewMode) {
    return <PreviewOverlay presentation={presentation} onClose={() => dispatch(setPreviewMode(false))} />;
  }

  return (
    <div className={styles.app}>
      <div className={styles.container}>
        <Toolbar presentation={presentation} canUndo={canUndo} canRedo={canRedo} onUndo={onUndo} onRedo={onRedo} />
        <h1 className={styles.title}>{presentation.name}</h1>
        <SlideList presentation={presentation} />
        <Workspace presentation={presentation} />
        <SlideProperties presentation={presentation} />
        <p>Количество слайдов: {presentation.slides.length}</p>
      </div>
    </div>
  );
}

export default App;
