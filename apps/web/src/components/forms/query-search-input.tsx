'use client';

import type { Route } from 'next';
import { useTranslations } from 'next-intl';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { FormInput } from '@/components/forms/form-input';
import { CloseIcon, SearchIcon } from '@/components/icons/action-icons';
import { queryHref } from '@/lib/query-href';

// The native search clear button only shows in some browsers (not iOS Safari), so it is hidden
// in favour of our own button, and the input keeps room on the right for it.
const SEARCH_INPUT_CLASS_NAME =
  'h-12 w-full rounded-full pl-11 pr-11 md:h-8 md:rounded-[var(--radius)] md:pl-3 md:pr-8 [&::-webkit-search-cancel-button]:appearance-none';

export function QuerySearchInput({
  className,
  label,
  placeholder,
  search,
  preserveParams,
}: {
  className?: string | undefined;
  label: string;
  placeholder: string;
  search: string;
  preserveParams: Record<string, string | undefined>;
}) {
  const t = useTranslations('common');
  const pathname = usePathname();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(search);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const nextSearch = value.trim();
      if (nextSearch === search) return;

      router.replace(queryHref(pathname, preserveParams, 'search', nextSearch) as Route);
    }, 500);

    return () => window.clearTimeout(timeout);
  }, [pathname, preserveParams, router, search, value]);

  // Clears only the search text: the other filters stay in preserveParams.
  const clearSearch = () => {
    setValue('');
    inputRef.current?.focus();
    if (search) router.replace(queryHref(pathname, preserveParams, 'search', '') as Route);
  };

  return (
    <div className={['relative w-full min-w-0', className].filter(Boolean).join(' ')}>
      <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--muted)] md:hidden" />
      <FormInput
        className={SEARCH_INPUT_CLASS_NAME}
        fieldClassName="m-0 min-w-0"
        label={label}
        labelClassName="sr-only"
        name="search"
        placeholder={placeholder}
        ref={inputRef}
        type="search"
        value={value}
        onChange={(event) => setValue(event.currentTarget.value)}
      />
      {value ? (
        <button
          aria-label={t('clearSearch')}
          className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 text-[var(--muted)] shadow-none hover:bg-[var(--surface-subtle)] hover:text-[var(--foreground)] md:right-1 md:h-6 md:w-6 md:rounded-[var(--radius)]"
          onClick={clearSearch}
          type="button"
        >
          <CloseIcon className="h-5 w-5 md:h-4 md:w-4" />
        </button>
      ) : null}
    </div>
  );
}
