'use client';

import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, X } from 'lucide-react';

export interface DropdownOption {
  value: string;
  label: string;
  /** Small text on the right, e.g. a count. */
  hint?: string;
}

interface DropdownProps {
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  /** Read by screen readers and shown as the sheet's title on phones. */
  label: string;
  id?: string;
  icon?: React.ReactNode;
  className?: string;
}

const SHEET = '(max-width: 639.98px)';
const useSafeLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Dropdown built from <div>s only (no <select>): a floating list on tablets and desktops, a bottom sheet
 * on phones. Works with touch, mouse, keyboard (arrows, Home/End, typing, Enter, Esc) and screen readers.
 */
export default function Dropdown({ value, options, onChange, label, id, icon, className = '' }: DropdownProps) {
  const uid = useId();
  const listId = `${uid}-list`;
  const trigger = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: '', at: 0 });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [box, setBox] = useState<React.CSSProperties | null>(null);
  const selected = options.findIndex((o) => o.value === value);
  const current = options[selected] ?? options[0];

  const show = () => {
    setActive(Math.max(0, selected));
    setOpen(true);
  };
  const hide = (refocus = true) => {
    setOpen(false);
    setBox(null);
    if (refocus) trigger.current?.focus({ preventScroll: true });
  };
  const pick = (i: number) => {
    const o = options[i];
    if (o && o.value !== value) onChange(o.value);
    hide();
  };

  // Place the floating list next to the trigger, above it when there is no room below
  useSafeLayoutEffect(() => {
    if (!open || !trigger.current) return;
    if (window.matchMedia(SHEET).matches) {
      setBox({});
      return;
    }
    const r = trigger.current.getBoundingClientRect();
    const width = Math.min(Math.max(r.width, 220), window.innerWidth - 16);
    const left = Math.min(Math.max(8, r.left), window.innerWidth - width - 8);
    const below = window.innerHeight - r.bottom - 14;
    const up = below < 240 && r.top > below;
    setBox({
      left,
      width,
      maxHeight: Math.min(340, up ? r.top - 14 : below),
      ...(up ? { bottom: window.innerHeight - r.top + 6 } : { top: r.bottom + 6 })
    });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panel.current?.contains(t) && !trigger.current?.contains(t)) hide(false);
    };
    const moved = (e: Event) => {
      if (!window.matchMedia(SHEET).matches && !panel.current?.contains(e.target as Node)) hide(false);
    };
    document.addEventListener('pointerdown', outside);
    window.addEventListener('scroll', moved, true);
    window.addEventListener('resize', moved);
    return () => {
      document.removeEventListener('pointerdown', outside);
      window.removeEventListener('scroll', moved, true);
      window.removeEventListener('resize', moved);
    };
  }, [open]);

  useEffect(() => {
    if (open && box) document.getElementById(`${uid}-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [open, box, active, uid]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        show();
      }
      return;
    }
    const last = options.length - 1;
    const to = { ArrowDown: Math.min(last, active + 1), ArrowUp: Math.max(0, active - 1), Home: 0, End: last }[e.key];
    if (to !== undefined) {
      e.preventDefault();
      setActive(to);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pick(active);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      hide();
    } else if (e.key === 'Tab') {
      hide(false);
    } else if (e.key.length === 1) {
      const fresh = e.timeStamp - typed.current.at > 700;
      typed.current = { text: (fresh ? '' : typed.current.text) + e.key.toLowerCase(), at: e.timeStamp };
      const hit = options.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text));
      if (hit >= 0) setActive(hit);
    }
  };

  return (
    <>
      <div
        ref={trigger}
        id={id}
        role="combobox"
        tabIndex={0}
        aria-label={`${label}: ${current?.label ?? ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${uid}-${active}` : undefined}
        onClick={() => (open ? hide() : show())}
        onKeyDown={onKeyDown}
        className={`dd-trigger ${className}`}
      >
        {icon}
        <div className="dd-value">{current?.label}</div>
        <ChevronDown className="dd-chevron" aria-hidden />
      </div>
      {open &&
        box &&
        createPortal(
          <div className="dd-layer">
            <div className="dd-backdrop" />
            <div ref={panel} className="dd-panel" style={box}>
              <div className="dd-head">
                <div className="dd-title">{label}</div>
                <div role="button" tabIndex={-1} aria-label="Close" className="dd-close" onClick={() => hide()}>
                  <X aria-hidden />
                </div>
              </div>
              <div role="listbox" id={listId} aria-label={label} className="dd-list">
                {options.map((o, i) => (
                  <div
                    key={o.value}
                    id={`${uid}-${i}`}
                    role="option"
                    aria-selected={i === selected}
                    data-active={i === active || undefined}
                    className="dd-option"
                    onPointerMove={(e) => e.pointerType === 'mouse' && setActive(i)}
                    onClick={() => pick(i)}
                  >
                    <div className="dd-label">{o.label}</div>
                    {o.hint && <div className="dd-hint">{o.hint}</div>}
                    <Check className="dd-check" aria-hidden />
                  </div>
                ))}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
