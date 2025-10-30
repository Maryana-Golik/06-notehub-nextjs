'use client';

import { useEffect, useMemo, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import styles from './Modal.module.css';

type ModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
};

export default function Modal({ isOpen, onClose, title, children }: ModalProps) {
  const [mounted, setMounted] = useState(false);


  const portalEl = useMemo(() => {
    if (typeof document === 'undefined') return null;
    let el = document.getElementById('modal-root') as HTMLElement | null;
    if (!el) {
      el = document.createElement('div');
      el.id = 'modal-root';
      document.body.appendChild(el);
    }
    return el;
  }, []);


  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);


  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    },
    [onClose]
  );


  useEffect(() => {
    if (!mounted || !isOpen) return;
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mounted, isOpen, handleKeyDown]);


  const handleOverlayClick: React.MouseEventHandler<HTMLDivElement> = (e) => {
    if (e.target === e.currentTarget) onClose();
  };


  if (!isOpen || !mounted || !portalEl) return null;

  const modalNode = (
    <div
      className={styles.overlay}
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Modal'}
    >
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {title && <h3 className={styles.title}>{title}</h3>}
        <button
          className={styles.close}
          type="button"
          aria-label="Close"
          onClick={onClose}
        >
          ×
        </button>
        <div className={styles.content}>{children}</div>
      </div>
    </div>
  );


  return createPortal(modalNode, portalEl);
}


