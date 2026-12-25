/**
 * hooks/useFocusQuery.ts
 *
 * Pembacaan data untuk layar pengelolaan. Data dibaca ulang setiap layar
 * kembali fokus, sehingga perubahan dari form (tambah/edit/hapus) langsung
 * terlihat tanpa memelihara cache sendiri.
 */

import { useFocusEffect } from 'expo-router';
import type { SQLiteDatabase } from 'expo-sqlite';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useReducer, useRef, useState } from 'react';

import {
  initialQueryState,
  queryReducer,
  type QueryState,
} from '../lib/queryState';

export type { QueryState };

export type ReloadOptions = {
  beforeApply?: () => void;
};

export type UseFocusQueryResult<T> = {
  state: QueryState<T>;
  /** Membaca ulang data diam-diam tanpa menghapus data lama. */
  reload: (options?: ReloadOptions) => void;
};

export function useFocusQuery<T>(
  run: (db: SQLiteDatabase) => Promise<T>
): UseFocusQueryResult<T> {
  const db = useSQLiteContext();
  const [state, dispatch] = useReducer(queryReducer<T>, undefined, initialQueryState);
  const [token, setToken] = useState(0);
  const beforeApplyRef = useRef<(() => void) | null>(null);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      async function load() {
        try {
          const data = await run(db);
          if (!cancelled) {
            const beforeApply = beforeApplyRef.current;
            beforeApplyRef.current = null;
            beforeApply?.();
            dispatch({ type: 'loaded', data });
          }
        } catch (error) {
          console.error('[db] Gagal membaca data:', error);
          if (!cancelled) {
            beforeApplyRef.current = null;
            dispatch({
              type: 'failed',
              message: error instanceof Error ? error.message : 'Kesalahan tidak diketahui.',
            });
          }
        }
      }

      load();

      return () => {
        cancelled = true;
      };
      // `run` sengaja tidak masuk dependensi: pemanggil mengirim closure baru
      // setiap render, dan kita hanya ingin membaca ulang saat fokus berubah
      // atau `token` (reload manual) berubah.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [db, token])
  );

  const reload = useCallback((options?: ReloadOptions) => {
    dispatch({ type: 'reload' });
    beforeApplyRef.current = options?.beforeApply ?? null;
    setToken((value) => value + 1);
  }, []);

  return { state, reload };
}
