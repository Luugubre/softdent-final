'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';

export default function FiltroCitasConsentimiento() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();
  const [isPending, startTransition] = useTransition();

  const queryActual = searchParams.get('q') ?? '';
  const searchParamsString = searchParams.toString();
  const [texto, setTexto] = useState(queryActual);

  useEffect(() => {
    const timer = setTimeout(() => {
      const limpio = texto.trim();
      if (limpio === queryActual) return;

      const params = new URLSearchParams(searchParamsString);
      params.set('page', '1');
      if (limpio) {
        params.set('q', limpio);
      } else {
        params.delete('q');
      }

      startTransition(() => {
        replace(`${pathname}?${params.toString()}`);
      });
    }, 350);

    return () => clearTimeout(timer);
  }, [texto, queryActual, searchParamsString, pathname, replace]);

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div className="relative w-full max-w-md">
        <input
          type="text"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Buscar por nombre, apellido o RUT del paciente..."
          className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
        />
        {texto && (
          <button
            type="button"
            onClick={() => setTexto('')}
            className="absolute right-2.5 top-2 text-xs font-bold text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        )}
      </div>
      {isPending && <span className="text-xs font-medium text-indigo-600">Filtrando resultados...</span>}
    </div>
  );
}