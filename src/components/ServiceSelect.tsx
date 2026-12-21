import React, { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface ServiceSelectProps {
  id: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}

export const ServiceSelect: React.FC<ServiceSelectProps> = ({ id, value, options, onChange }) => {
  const reducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  // Keep the highlighted option in view
  useEffect(() => {
    if (!open) return;
    const el = listRef.current?.children[activeIndex] as HTMLElement | undefined;
    el?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex]);

  const openList = () => {
    setActiveIndex(Math.max(0, options.indexOf(value)));
    setOpen(true);
  };

  const select = (option: string) => {
    onChange(option);
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Tab' && open) {
      setOpen(false);
      return;
    }
    if (e.key === 'Escape' && open) {
      // Close only the dropdown, not the whole modal
      e.stopPropagation();
      setOpen(false);
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        openList();
        return;
      }
      setActiveIndex((i) =>
        e.key === 'ArrowDown' ? Math.min(options.length - 1, i + 1) : Math.max(0, i - 1)
      );
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (open) {
        const chosen = options[activeIndex];
        if (chosen !== undefined) select(chosen);
      } else {
        openList();
      }
    }
  };

  const activeOptionId = open ? `${listId}-option-${activeIndex}` : undefined;

  return (
    <div ref={wrapRef} className="relative mt-1.5" onKeyDown={onKeyDown}>
      <button
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={activeOptionId}
        onClick={() => (open ? setOpen(false) : openList())}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border bg-slate-50/70 px-3.5 py-2.5 text-left text-sm text-slate-900 transition-colors focus:border-[#7CB342] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7CB342]/20 ${
          open ? 'border-[#7CB342] bg-white ring-2 ring-[#7CB342]/20' : 'border-slate-200'
        }`}
      >
        <span className="truncate">{value}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#558B2F] transition-transform duration-300 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            ref={listRef}
            id={listId}
            role="listbox"
            data-lenis-prevent
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scaleY: 0.96 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scaleY: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scaleY: 0.96 }}
            transition={{ duration: reducedMotion ? 0.08 : 0.16, ease: 'easeOut' }}
            style={{ transformOrigin: 'top' }}
            className="absolute left-0 right-0 z-30 mt-1.5 max-h-56 overflow-y-auto overscroll-contain rounded-2xl border border-[#7CB342]/25 bg-white p-1.5 shadow-[0_18px_40px_-12px_rgba(24,48,12,0.35)]"
          >
            {options.map((option, idx) => {
              const selected = option === value;
              const active = idx === activeIndex;
              return (
                <li
                  key={option}
                  id={`${listId}-option-${idx}`}
                  role="option"
                  aria-selected={selected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => select(option)}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm transition-colors ${
                    active ? 'bg-[#7CB342] text-white' : 'text-slate-700'
                  } ${selected && !active ? 'bg-[#F1F8E9] font-semibold text-[#3E6B1C]' : ''}`}
                >
                  <span>{option}</span>
                  {selected && <Check className="h-4 w-4 shrink-0" />}
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
};
