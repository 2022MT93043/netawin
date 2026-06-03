import { useRef, type ReactNode } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/utils/cn';
import { TableSkeleton } from './Skeleton';
import { EmptyState } from '@/components/common/EmptyState';

export interface Column<T> {
  key: string;
  header: ReactNode;
  cell: (row: T, index: number) => ReactNode;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  width?: string;
  className?: string;
}

interface SortState {
  key: string;
  dir: 'asc' | 'desc';
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyFn: (row: T) => string;
  isLoading?: boolean;
  loadingRows?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  sort?: SortState;
  onSort?: (key: string) => void;
  onRowClick?: (row: T) => void;
  className?: string;
  stickyHeader?: boolean;
  selectedRowIds?: string[];
  onSelectedRowIdsChange?: (ids: string[]) => void;
  /** Enable row virtualization for large datasets. Requires maxHeight to be set. */
  virtualize?: boolean;
  /** Max height in pixels for the scrollable container (required when virtualize=true). */
  maxHeight?: number;
}

const VIRTUAL_THRESHOLD = 50;

function SortIcon({ col, current }: { col: Column<unknown>; current?: SortState }) {
  if (!col.sortable) return null;
  if (current?.key !== col.key)
    return <ChevronsUpDown size={13} className="opacity-40 ml-1 inline" />;
  return current.dir === 'asc' ? (
    <ChevronUp size={13} className="ml-1 inline text-primary-500" />
  ) : (
    <ChevronDown size={13} className="ml-1 inline text-primary-500" />
  );
}

function PlainDataTable<T>({
  columns,
  data,
  keyFn,
  sort,
  onSort,
  onRowClick,
  className,
  stickyHeader,
  selectedRowIds,
  onSelectedRowIdsChange,
}: DataTableProps<T>) {
  const selectable = Boolean(onSelectedRowIdsChange);

  function toggleRow(id: string) {
    if (!onSelectedRowIdsChange || !selectedRowIds) return;
    const next = selectedRowIds.includes(id)
      ? selectedRowIds.filter((x) => x !== id)
      : [...selectedRowIds, id];
    onSelectedRowIdsChange(next);
  }

  function toggleAll() {
    if (!onSelectedRowIdsChange || !selectedRowIds) return;
    const allIds = data.map(keyFn);
    const allSelected = allIds.every((id) => selectedRowIds.includes(id));
    onSelectedRowIdsChange(allSelected ? [] : allIds);
  }

  const allSelected =
    selectable && data.length > 0 && data.every((row) => selectedRowIds?.includes(keyFn(row)));
  const someSelected =
    selectable && !allSelected && data.some((row) => selectedRowIds?.includes(keyFn(row)));

  return (
    <div className={cn('overflow-x-auto', className)}>
      <table className="w-full text-left">
        <thead className={cn(stickyHeader && 'sticky top-0 z-10')}>
          <tr className="border-b border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-900">
            {selectable && (
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  checked={allSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = someSelected;
                  }}
                  onChange={toggleAll}
                  className="h-4 w-4 rounded border-surface-400 text-primary-500 focus:ring-primary-500 cursor-pointer"
                  aria-label="Select all rows"
                />
              </th>
            )}
            {columns.map((col) => (
              <th
                key={col.key}
                style={col.width ? { width: col.width } : undefined}
                className={cn(
                  'px-4 py-3 text-xs font-semibold uppercase tracking-wide text-surface-400 select-none',
                  col.align === 'center' && 'text-center',
                  col.align === 'right' && 'text-right',
                  col.sortable &&
                    'cursor-pointer hover:text-surface-600 dark:hover:text-surface-200',
                  col.className,
                )}
                onClick={col.sortable ? () => onSort?.(col.key) : undefined}
              >
                {col.header}
                <SortIcon col={col as Column<unknown>} current={sort} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-100 dark:divide-surface-700">
          {data.map((row, i) => {
            const id = keyFn(row);
            const isSelected = selectedRowIds?.includes(id) ?? false;
            return (
              <tr
                key={id}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(
                  'transition-colors',
                  onRowClick && 'cursor-pointer hover:bg-surface-50 dark:hover:bg-surface-700/40',
                  isSelected && 'bg-primary-500/10',
                )}
              >
                {selectable && (
                  <td
                    className="w-10 px-4 py-3"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleRow(id);
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleRow(id)}
                      className="h-4 w-4 rounded border-surface-400 text-primary-500 focus:ring-primary-500 cursor-pointer"
                      aria-label={`Select row ${id}`}
                    />
                  </td>
                )}
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      'px-4 py-3 text-sm text-surface-700 dark:text-surface-200',
                      col.align === 'center' && 'text-center',
                      col.align === 'right' && 'text-right',
                      col.className,
                    )}
                  >
                    {col.cell(row, i)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function VirtualizedDataTable<T>({
  columns,
  data,
  keyFn,
  sort,
  onSort,
  onRowClick,
  className,
  selectedRowIds,
  onSelectedRowIdsChange,
  maxHeight = 600,
}: DataTableProps<T> & { maxHeight: number }) {
  const parentRef = useRef<HTMLDivElement>(null);
  const selectable = Boolean(onSelectedRowIdsChange);
  const colCount = columns.length + (selectable ? 1 : 0);

  function toggleRow(id: string) {
    if (!onSelectedRowIdsChange || !selectedRowIds) return;
    const next = selectedRowIds.includes(id)
      ? selectedRowIds.filter((x) => x !== id)
      : [...selectedRowIds, id];
    onSelectedRowIdsChange(next);
  }

  function toggleAll() {
    if (!onSelectedRowIdsChange || !selectedRowIds) return;
    const allIds = data.map(keyFn);
    const allSelected = allIds.every((id) => selectedRowIds.includes(id));
    onSelectedRowIdsChange(allSelected ? [] : allIds);
  }

  const allSelected =
    selectable && data.length > 0 && data.every((row) => selectedRowIds?.includes(keyFn(row)));
  const someSelected =
    selectable && !allSelected && data.some((row) => selectedRowIds?.includes(keyFn(row)));

  const rowVirtualizer = useVirtualizer({
    count: data.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 48,
    overscan: 5,
  });

  const virtualItems = rowVirtualizer.getVirtualItems();
  const paddingTop = virtualItems.length > 0 ? virtualItems[0]!.start : 0;
  const paddingBottom =
    virtualItems.length > 0
      ? rowVirtualizer.getTotalSize() - virtualItems[virtualItems.length - 1]!.end
      : 0;

  return (
    <div
      ref={parentRef}
      className={cn('overflow-x-auto overflow-y-auto', className)}
      style={{ maxHeight }}
    >
      <table className="w-full text-left">
        <thead className="sticky top-0 z-10">
          <tr className="border-b border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-900">
            {selectable && (
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  checked={allSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = someSelected;
                  }}
                  onChange={toggleAll}
                  className="h-4 w-4 rounded border-surface-400 text-primary-500 focus:ring-primary-500 cursor-pointer"
                  aria-label="Select all rows"
                />
              </th>
            )}
            {columns.map((col) => (
              <th
                key={col.key}
                style={col.width ? { width: col.width } : undefined}
                className={cn(
                  'px-4 py-3 text-xs font-semibold uppercase tracking-wide text-surface-400 select-none',
                  col.align === 'center' && 'text-center',
                  col.align === 'right' && 'text-right',
                  col.sortable &&
                    'cursor-pointer hover:text-surface-600 dark:hover:text-surface-200',
                  col.className,
                )}
                onClick={col.sortable ? () => onSort?.(col.key) : undefined}
              >
                {col.header}
                <SortIcon col={col as Column<unknown>} current={sort} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-100 dark:divide-surface-700">
          {paddingTop > 0 && (
            <tr>
              <td colSpan={colCount} style={{ height: paddingTop }} />
            </tr>
          )}
          {virtualItems.map((virtualItem) => {
            const row = data[virtualItem.index]!;
            const id = keyFn(row);
            const isSelected = selectedRowIds?.includes(id) ?? false;
            return (
              <tr
                key={virtualItem.key}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(
                  'transition-colors',
                  onRowClick && 'cursor-pointer hover:bg-surface-50 dark:hover:bg-surface-700/40',
                  isSelected && 'bg-primary-500/10',
                )}
              >
                {selectable && (
                  <td
                    className="w-10 px-4 py-3"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleRow(id);
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleRow(id)}
                      className="h-4 w-4 rounded border-surface-400 text-primary-500 focus:ring-primary-500 cursor-pointer"
                      aria-label={`Select row ${id}`}
                    />
                  </td>
                )}
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      'px-4 py-3 text-sm text-surface-700 dark:text-surface-200',
                      col.align === 'center' && 'text-center',
                      col.align === 'right' && 'text-right',
                      col.className,
                    )}
                  >
                    {col.cell(row, virtualItem.index)}
                  </td>
                ))}
              </tr>
            );
          })}
          {paddingBottom > 0 && (
            <tr>
              <td colSpan={colCount} style={{ height: paddingBottom }} />
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export function DataTable<T>(props: DataTableProps<T>) {
  const { isLoading, loadingRows = 5, data, emptyTitle, emptyDescription, emptyAction,
    virtualize, maxHeight = 600, className } = props;

  if (isLoading) {
    return (
      <div className={cn('p-6', className)}>
        <TableSkeleton rows={loadingRows} />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <EmptyState title={emptyTitle ?? 'No data'} description={emptyDescription} action={emptyAction} />
    );
  }

  if (virtualize && data.length > VIRTUAL_THRESHOLD) {
    return <VirtualizedDataTable {...props} maxHeight={maxHeight} />;
  }

  return <PlainDataTable {...props} />;
}
