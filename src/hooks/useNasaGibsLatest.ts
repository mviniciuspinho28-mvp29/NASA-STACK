'use client';

import { useEffect, useState } from 'react';

export interface NasaGibsLatest {
  origem: 'nasa-gibs' | 'indisponivel' | 'carregando';
  data: string | null;
  url: string | null;
  credito: string;
}

/** Imagem global mais recente da NASA (GIBS/MODIS). Só busca quando `enabled` (camada "Imagem do Dia" ativa). */
export function useNasaGibsLatest(enabled: boolean): NasaGibsLatest {
  const [state, setState] = useState<NasaGibsLatest>({ origem: 'carregando', data: null, url: null, credito: '' });

  useEffect(() => {
    if (!enabled || state.origem !== 'carregando') return;
    let cancelled = false;
    fetch('/api/nasa-gibs-latest')
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((json: Omit<NasaGibsLatest, 'origem'> & { origem: 'nasa-gibs' | 'indisponivel' }) => {
        if (!cancelled) setState(json);
      })
      .catch(() => {
        if (!cancelled) setState({ origem: 'indisponivel', data: null, url: null, credito: '' });
      });
    return () => {
      cancelled = true;
    };
  }, [enabled, state.origem]);

  return state;
}
