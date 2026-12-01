'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
  type RefObject,
} from 'react';
import type { VariantProps } from 'class-variance-authority';
import { useCloseOnOutsideClick } from '@/hooks/use-close-on-outside-click';
import { tableRowActionsTriggerClassName } from './table-row-actions.styles';

export const tableRowActionClassName =
  'flex min-h-[38px] w-full cursor-pointer items-center justify-start gap-2.5 rounded-md border-0 bg-transparent px-2.5 py-2 text-left font-medium text-[var(--foreground)] shadow-none hover:bg-[var(--surface-subtle)] disabled:cursor-not-allowed disabled:opacity-60';

const destructiveActionClassName = '!text-[var(--danger)]';

type TableRowActionsContextValue = {
  closeMenu: () => void;
};

const TableRowActionsContext = createContext<TableRowActionsContextValue | null>(null);

export function useTableRowActions() {
  const context = useContext(TableRowActionsContext);
  if (!context) {
    throw new Error('useTableRowActions must be used inside TableRowActions');
  }

  return context;
}

export function TableRowActions({
  appearance,
  children,
  className,
  ignoreOutsideClickRefs = [],
  label,
  outsideClickDisabled = false,
}: {
  children: ReactNode;
  className?: string | undefined;
  ignoreOutsideClickRefs?: Array<RefObject<Element | null>>;
  label: string;
  outsideClickDisabled?: boolean;
} & VariantProps<typeof tableRowActionsTriggerClassName>) {
  const menuRef = useRef<HTMLDetailsElement>(null);
  const menuContentRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState<{ top: number; right: number } | null>(null);

  const closeMenu = useCallback(() => {
    const menu = menuRef.current;
    if (menu) {
      const restoreFocus = menu.contains(document.activeElement);
      menu.open = false;
      if (restoreFocus) menu.querySelector('summary')?.focus();
    }
    setMenuOpen(false);
    setMenuPosition(null);
  }, []);

  const getMenuPosition = useCallback(() => {
    const trigger = menuRef.current?.querySelector('summary');
    if (!trigger) return null;

    const triggerRect = trigger.getBoundingClientRect();
    const menuHeight = menuContentRef.current?.offsetHeight ?? 0;
    const preferredTop = triggerRect.bottom + 6;
    const maxTop = window.innerHeight - menuHeight - 8;

    return {
      top: Math.max(8, Math.min(preferredTop, maxTop)),
      right: Math.max(8, window.innerWidth - triggerRect.right),
    };
  }, []);

  useLayoutEffect(() => {
    if (!menuOpen) return;

    const updateMenuPosition = () => {
      const nextPosition = getMenuPosition();
      if (nextPosition) setMenuPosition(nextPosition);
    };

    updateMenuPosition();
    window.addEventListener('resize', updateMenuPosition);
    window.addEventListener('scroll', updateMenuPosition, true);

    return () => {
      window.removeEventListener('resize', updateMenuPosition);
      window.removeEventListener('scroll', updateMenuPosition, true);
    };
  }, [getMenuPosition, menuOpen]);

  // Dialogs opened from the menu render inside it, so the menu has to stay open while one is
  // shown (a closed <details> hides its content). Close the menu once that dialog closes.
  useEffect(() => {
    const menuContent = menuContentRef.current;
    if (!menuContent) return;

    const handleDialogClose = (event: Event) => {
      if (event.target instanceof HTMLDialogElement) closeMenu();
    };

    // `close` does not bubble, so listen in the capture phase.
    menuContent.addEventListener('close', handleDialogClose, true);
    return () => menuContent.removeEventListener('close', handleDialogClose, true);
  }, [closeMenu]);

  useCloseOnOutsideClick({
    closeOnEscape: true,
    refs: [menuRef as RefObject<Element | null>, ...ignoreOutsideClickRefs],
    onOutsideClick: closeMenu,
    enabled: menuOpen && !outsideClickDisabled,
  });

  return (
    <details
      className={
        className ??
        'group relative col-start-2 row-start-1 row-end-[span_4] self-start justify-self-end md:col-auto md:row-auto md:self-auto'
      }
      onToggle={(event) => {
        const open = event.currentTarget.open;
        setMenuOpen(open);
        setMenuPosition(open ? getMenuPosition() : null);
      }}
      ref={menuRef}
    >
      <summary aria-label={label} className={tableRowActionsTriggerClassName({ appearance })}>
        <svg aria-hidden="true" className="h-5 w-5 fill-current" viewBox="0 0 20 20">
          <circle cx="10" cy="4" r="1.6" />
          <circle cx="10" cy="10" r="1.6" />
          <circle cx="10" cy="16" r="1.6" />
        </svg>
      </summary>
      <div
        className="fixed z-50 w-[220px] overflow-hidden rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-1.5 shadow-[0_12px_32px_rgba(31,35,40,0.16)]"
        onSubmit={(event) => {
          // A form submitted straight from the menu is the chosen action. One confirmed in a
          // dialog closes the menu when that dialog closes, so its pending state stays visible.
          const submitter = (event.nativeEvent as SubmitEvent).submitter;
          if (!submitter?.closest('dialog')) closeMenu();
        }}
        ref={menuContentRef}
        style={{
          top: menuPosition?.top ?? 0,
          right: menuPosition?.right ?? 0,
          visibility: menuPosition ? 'visible' : 'hidden',
        }}
      >
        <TableRowActionsContext.Provider value={{ closeMenu }}>
          {children}
        </TableRowActionsContext.Provider>
      </div>
    </details>
  );
}

export function TableRowAction({
  children,
  className,
  destructive = false,
  onSelect,
  type = 'button',
  ...props
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> & {
  destructive?: boolean;
  onSelect?: () => void;
  type?: ButtonHTMLAttributes<HTMLButtonElement>['type'];
}) {
  const context = useTableRowActions();

  return (
    <button
      className={[
        tableRowActionClassName,
        destructive ? destructiveActionClassName : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
      type={type}
      {...props}
      onClick={(event) => {
        props.onClick?.(event);
        if (event.defaultPrevented || props.disabled) return;
        onSelect?.();
        if (onSelect) context.closeMenu();
      }}
    >
      {children}
    </button>
  );
}

export function tableRowActionClassNameFor({
  className,
  destructive = false,
}: {
  className?: string | undefined;
  destructive?: boolean;
} = {}) {
  return [tableRowActionClassName, destructive ? destructiveActionClassName : '', className ?? '']
    .filter(Boolean)
    .join(' ');
}
