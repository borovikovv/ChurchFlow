'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import { Button, type ButtonVariant } from '@/components/ui/button';

export function ConfirmSubmitButton({
  triggerLabel,
  title,
  description,
  notice,
  confirmLabel,
  cancelLabel = 'Cancel',
  pendingLabel = 'Working…',
  variant = 'secondary',
  confirmVariant = variant,
  name,
  value,
  triggerClassName,
}: {
  triggerLabel: string;
  title: string;
  description: string;
  /** A warning shown under the description, e.g. what else the action affects. */
  notice?: ReactNode | undefined;
  confirmLabel: string;
  cancelLabel?: string;
  pendingLabel?: string;
  variant?: ButtonVariant;
  confirmVariant?: ButtonVariant;
  name?: string;
  value?: string;
  triggerClassName?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const { pending } = useFormStatus();
  const wasPending = useRef(false);

  // Close the confirmation once the submission it started has finished. The result itself is
  // reported by the form (toast, refresh), and the row this dialog lives in may stay mounted.
  useEffect(() => {
    if (wasPending.current && !pending) dialogRef.current?.close();
    wasPending.current = pending;
  }, [pending]);

  return (
    <>
      <Button
        className={triggerClassName}
        disabled={pending}
        onClick={(event) => {
          const form = event.currentTarget.form;
          if (form && !form.reportValidity()) {
            return;
          }
          dialogRef.current?.showModal();
        }}
        type="button"
        variant={variant}
      >
        {triggerLabel}
      </Button>
      <dialog
        aria-describedby={descriptionId}
        aria-labelledby={titleId}
        className="fixed inset-0 m-auto max-h-[calc(100dvh-32px)] w-[min(480px,calc(100%-32px))] max-w-none rounded-xl border border-[var(--line)] bg-[var(--surface)] p-0 text-[var(--foreground)] shadow-[0_16px_48px_rgba(31,35,40,0.2)] backdrop:bg-[rgba(31,35,40,0.45)] backdrop:backdrop-blur-[1px]"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            event.currentTarget.close();
          }
        }}
        ref={dialogRef}
      >
        <div className="grid gap-6 p-6">
          <div className="grid gap-2 [&_h2]:m-0 [&_h2]:text-xl [&_p]:m-0 [&_p]:text-[var(--muted)]">
            <h2 id={titleId}>{title}</h2>
            <p id={descriptionId}>{description}</p>
          </div>
          {notice ? (
            <div className="rounded-[var(--radius)] border border-[rgba(154,103,0,0.3)] bg-[var(--warning-subtle)] p-3 text-sm">
              {notice}
            </div>
          ) : null}
          <div className="flex flex-col-reverse items-stretch justify-end gap-2 md:flex-row md:items-center">
            <Button
              disabled={pending}
              onClick={() => dialogRef.current?.close()}
              type="button"
              variant="secondary"
            >
              {cancelLabel}
            </Button>
            <Button
              disabled={pending}
              name={name}
              type="submit"
              value={value}
              variant={confirmVariant}
            >
              {pending ? pendingLabel : confirmLabel}
            </Button>
          </div>
        </div>
      </dialog>
    </>
  );
}
