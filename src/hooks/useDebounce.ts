import { useEffect, useState } from 'react';

/**
 * Retrasa la propagación de cambios en inputs de búsqueda para evitar re-renders
 * y filtrados pesados en cada pulsación. Limpia inmediatamente cuando `value === ''`.
 */
export function useDebounce<T>(value: T, delayMs = 250): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    if (typeof value === 'string' && value.length === 0) {
      setDebouncedValue(value);
      return;
    }

    const timer = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
}
