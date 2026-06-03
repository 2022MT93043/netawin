import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { Input } from './Input';
import { useDebounce } from '@/hooks/useDebounce';

interface SearchInputProps {
  onSearch: (query: string) => void;
  placeholder?: string;
  defaultValue?: string;
  debounceMs?: number;
  className?: string;
}

export function SearchInput({
  onSearch,
  placeholder = 'Search...',
  defaultValue = '',
  debounceMs = 300,
  className,
}: SearchInputProps) {
  const [value, setValue] = useState(defaultValue);
  const debouncedValue = useDebounce(value, debounceMs);

  useEffect(() => {
    onSearch(debouncedValue);
  }, [debouncedValue, onSearch]);

  return (
    <div className="relative w-full max-w-sm">
      <Input
        placeholder={placeholder}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className={`pl-10 ${className}`}
      />
      <Search
        size={18}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400 pointer-events-none"
      />
    </div>
  );
}
