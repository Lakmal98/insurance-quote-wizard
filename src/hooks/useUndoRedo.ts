import { useState, useCallback, useEffect } from 'react';
import { UndoRedoState } from '../types';

const MAX_HISTORY_SIZE = 50;

export function useUndoRedo<T>(initialPresent: T) {
  const [state, setState] = useState<UndoRedoState<T>>({
    past: [],
    present: initialPresent,
    future: [],
  });

  const canUndo = state.past.length > 0;
  const canRedo = state.future.length > 0;

  const undo = useCallback(() => {
    if (!canUndo) return;

    setState((current) => {
      const previous = current.past[current.past.length - 1];
      const newPast = current.past.slice(0, -1);
      const newFuture = [current.present, ...current.future].slice(
        0,
        MAX_HISTORY_SIZE - 1
      );

      return {
        past: newPast,
        present: previous,
        future: newFuture,
      };
    });
  }, [canUndo]);

  const redo = useCallback(() => {
    if (!canRedo) return;

    setState((current) => {
      const next = current.future[0];
      const newFuture = current.future.slice(1);
      const newPast = [...current.past, current.present].slice(
        -(MAX_HISTORY_SIZE - 1)
      );

      return {
        past: newPast,
        present: next,
        future: newFuture,
      };
    });
  }, [canRedo]);

  const set = useCallback((newPresent: T) => {
    setState((current) => {
      if (newPresent === current.present) {
        return current;
      }

      const newPast = [...current.past, current.present].slice(
        -(MAX_HISTORY_SIZE - 1)
      );

      return {
        past: newPast,
        present: newPresent,
        future: [],
      };
    });
  }, []);

  const reset = useCallback((newPresent: T) => {
    setState({
      past: [],
      present: newPresent,
      future: [],
    });
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if (
        (e.metaKey || e.ctrlKey) &&
        (e.key === 'y' || (e.key === 'z' && e.shiftKey))
      ) {
        e.preventDefault();
        redo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  return {
    state: state.present,
    set,
    reset,
    undo,
    redo,
    canUndo,
    canRedo,
  };
}

