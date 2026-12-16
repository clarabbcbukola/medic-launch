import { useCallback, useEffect, useState } from 'react';

import {
  loadPublishedFormulary,
  type FormularySource,
} from '../services/formularyService';

import type { DrugReferenceEntry } from '../types/medic';

interface FormularyState {
  entries: DrugReferenceEntry[];
  source: FormularySource;
  loading: boolean;
  loadedAt: string | null;
  error: string | null;
}

const initialState: FormularyState = {
  entries: [],
  source: 'bundled',
  loading: true,
  loadedAt: null,
  error: null,
};

export function useFormulary() {
  const [state, setState] = useState<FormularyState>(initialState);

  const refresh = useCallback(async () => {
    setState((current) => ({
      ...current,
      loading: true,
      error: null,
    }));

    const result = await loadPublishedFormulary();

    setState({
      entries: result.entries,
      source: result.source,
      loading: false,
      loadedAt: result.loadedAt,
      error: result.error ?? null,
    });
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return {
    ...state,
    refresh,
  };
}