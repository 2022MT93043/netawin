import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';
import { cn } from '@/utils/cn';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
  className?: string;
}

/**
 * Branded Pagination component using NetaWin surface and primary colors.
 */
export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  isLoading,
  className,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = getPaginationRange(currentPage, totalPages);

  return (
    <nav
      aria-label="Pagination"
      className={cn('flex items-center justify-center gap-1 my-8', className)}
    >
      <Button
        variant="ghost"
        size="sm"
        disabled={currentPage === 1 || isLoading}
        onClick={() => onPageChange(currentPage - 1)}
        className="text-surface-400 hover:text-white"
      >
        <ChevronLeft size={18} className="mr-1" />
        Previous
      </Button>

      <div className="flex items-center gap-1 mx-2">
        {pages.map((page, index) =>
          typeof page === 'number' ? (
            <Button
              key={page}
              size="sm"
              variant={page === currentPage ? 'primary' : 'ghost'}
              disabled={isLoading}
              onClick={() => onPageChange(page)}
              className={cn(
                'min-w-[36px] h-9 transition-colors',
                page === currentPage
                  ? 'bg-[#2B5F8E] text-white hover:bg-[#1B4F7A]'
                  : 'text-surface-400 hover:text-white hover:bg-[#1E2A3A]',
              )}
            >
              {page}
            </Button>
          ) : (
            <span key={`ellipsis-${index}`} className="px-2 text-surface-500 select-none">
              {page}
            </span>
          ),
        )}
      </div>

      <Button
        variant="ghost"
        size="sm"
        disabled={currentPage === totalPages || isLoading}
        onClick={() => onPageChange(currentPage + 1)}
        className="text-surface-400 hover:text-white"
      >
        Next
        <ChevronRight size={18} className="ml-1" />
      </Button>
    </nav>
  );
}

function getPaginationRange(current: number, total: number) {
  const delta = 2;
  const range: (number | string)[] = [];
  const left = current - delta;
  const right = current + delta + 1;
  let l: number | undefined;

  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || (i >= left && i < right)) {
      if (l) {
        if (i - l === 2) range.push(l + 1);
        else if (i - l > 2) range.push('...');
      }
      range.push(i);
      l = i;
    }
  }
  return range;
}
