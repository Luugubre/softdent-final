import React, { Suspense } from 'react';
import Link from 'next/link';
import { requerirPermiso } from '@/lib/auth';
import { obtenerCitasDoctor, obtenerPlantillasActivas } from './actions';
import TablaCitasConsentimiento from '@/components/citas-consentimiento/TablaCitasConsentimiento';
import FiltroCitasConsentimiento from '@/components/citas-consentimiento/FiltroCitasConsentimiento';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 10;

interface PageProps {
  searchParams: Promise<{ q?: string; page?: string }>;
}

export default async function CitasConsentimientoPage({ searchParams }: PageProps) {
  const usuario = await requerirPermiso('consentimientos.gestionar');
  const params = await searchParams;
  const query = params.q ?? '';
  const paginaActual = Math.max(1, Number(params.page) || 1);

  const [{ citas, total }, plantillas] = await Promise.all([
    obtenerCitasDoctor({ query, page: paginaActual, pageSize: PAGE_SIZE }),
    obtenerPlantillasActivas(),
  ]);

  const totalPaginas = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const crearUrlPagina = (nuevaPagina: number) => {
    const sp = new URLSearchParams();
    if (query) sp.set('q', query);
    sp.set('page', String(nuevaPagina));
    return `/citas-consentimiento?${sp.toString()}`;
  };

  return (
    <main className="p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Gestión de Citas y Consentimientos Informados
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Sesión activa: <span className="font-semibold text-gray-700">{usuario.email}</span>
          </p>
        </div>
      </div>

      {/* Buscador por paciente o RUT envuelto en Suspense para build estricto en Vercel */}
      <Suspense fallback={<div className="mb-4 h-10 w-full max-w-md rounded-lg bg-gray-100 animate-pulse" />}>
        <FiltroCitasConsentimiento />
      </Suspense>

      {citas.length === 0 ? (
        <div className="p-6 bg-gray-50 border rounded text-center text-gray-500">
          {query
            ? `No se encontraron citas para "${query}".`
            : 'No tienes citas asignadas para tu cuenta actualmente.'}
        </div>
      ) : (
        <>
          <TablaCitasConsentimiento
            citasIniciales={citas}
            plantillas={plantillas}
            doctorId={usuario.id}
          />

          {/* Barra de paginación */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-gray-600">
            <span>
              Mostrando página <strong>{paginaActual}</strong> de <strong>{totalPaginas}</strong> ({total}{' '}
              {total === 1 ? 'registro' : 'registros'})
            </span>

            <div className="flex items-center gap-2">
              {paginaActual > 1 ? (
                <Link
                  href={crearUrlPagina(paginaActual - 1)}
                  className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 font-medium hover:bg-gray-50"
                >
                  ← Anterior
                </Link>
              ) : (
                <span className="rounded-lg border border-gray-200 bg-gray-100 px-3 py-1.5 text-gray-400 cursor-not-allowed">
                  ← Anterior
                </span>
              )}

              {paginaActual < totalPaginas ? (
                <Link
                  href={crearUrlPagina(paginaActual + 1)}
                  className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 font-medium hover:bg-gray-50"
                >
                  Siguiente →
                </Link>
              ) : (
                <span className="rounded-lg border border-gray-200 bg-gray-100 px-3 py-1.5 text-gray-400 cursor-not-allowed">
                  Siguiente →
                </span>
              )}
            </div>
          </div>
        </>
      )}
    </main>
  );
}