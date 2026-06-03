import { useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * Manages pagination state and synchronizes it with the URL.
 */
export function usePagination(initialPage = 1, initialLimit = 10) {
  const [searchParams, setSearchParams] = useSearchParams();
  const pageParam = searchParams.get('page');

  const [page, setPage] = useState(pageParam ? parseInt(pageParam) : initialPage);
  const [limit] = useState(initialLimit);

  const handlePageChange = useCallback(
    (newPage: number) => {
      setPage(newPage);
      setSearchParams((prev) => {
        prev.set('page', newPage.toString());
        return prev;
      });
    },
    [setSearchParams],
  );

  return {
    page,
    limit,
    setPage: handlePageChange,
    skip: (page - 1) * limit,
  };
}
