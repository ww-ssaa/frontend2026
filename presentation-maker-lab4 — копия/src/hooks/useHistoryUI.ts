import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '../store/hooks.js';
import { undo, redo } from '../store/slices/presentationSlice.js';
import { getCanUndo, getCanRedo } from '../store/slices/selectors.js';

function useHistoryUI() {
  const dispatch = useAppDispatch();
  const canUndo = useSelector(getCanUndo);
  const canRedo = useSelector(getCanRedo);

  const onUndo = useCallback(() => dispatch(undo()), [dispatch]);
  const onRedo = useCallback(() => dispatch(redo()), [dispatch]);

  return { canUndo, canRedo, onUndo, onRedo };
}

export default useHistoryUI;
