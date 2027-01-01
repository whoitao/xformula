'use client';

import { useEffect, useRef, useState } from 'react';

interface UseListKeyboardOptions {
  count: number;
  onEnter: (index: number) => void;
  resetKey?: string;
  onEscape?: () => void;
  itemSelector?: string;
}

const DEFAULT_ITEM_SELECTOR = '.formula-card[data-kbd-active="true"]';

export function useListKeyboard({
  count,
  onEnter,
  resetKey,
  onEscape,
  itemSelector = DEFAULT_ITEM_SELECTOR,
}: UseListKeyboardOptions) {
  const [active, setActive] = useState(-1);
  const onEnterRef = useRef(onEnter);
  const onEscapeRef = useRef(onEscape);

  useEffect(() => {
    onEnterRef.current = onEnter;
    onEscapeRef.current = onEscape;
  });

  useEffect(() => {
    setActive(-1);
  }, [resetKey]);

  useEffect(() => {
    if (active >= count) setActive(count > 0 ? count - 1 : -1);
  }, [count, active]);

  useEffect(() => {
    if (active < 0) return;
    const item = document.querySelector(itemSelector);
    item?.scrollIntoView({ block: 'nearest' });
  }, [active, itemSelector]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('[role="menu"], [role="listbox"], [role="dialog"]')) return;
      if (
        target &&
        (target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)
      )
        return;
      const inSearch = Boolean(target?.closest('form[role="search"]'));
      if (target?.tagName === 'INPUT' && !inSearch) return;

      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (count === 0) return;
        e.preventDefault();
        const delta = e.key === 'ArrowDown' ? 1 : -1;
        setActive((prev) => {
          if (prev < 0) return delta > 0 ? 0 : count - 1;
          return (prev + delta + count) % count;
        });
        return;
      }

      if (e.key === 'Enter') {
        if (active < 0) return;
        if (target?.closest('button, a, input[type="checkbox"], input[type="radio"]')) return;
        e.preventDefault();
        onEnterRef.current(active);
        return;
      }

      if (e.key === 'Escape') {
        if (active >= 0) {
          e.preventDefault();
          setActive(-1);
        } else if (onEscapeRef.current) {
          onEscapeRef.current();
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [count, active]);

  return { active, clear: () => setActive(-1) };
}
