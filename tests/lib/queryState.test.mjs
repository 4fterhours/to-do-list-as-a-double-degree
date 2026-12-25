/**
 * tests/lib/queryState.test.mjs
 *
 * Domain: status pembacaan data layar (loading / ready / error).
 *
 * Kode yang diuji: lib/queryState.ts — reducer yang dipakai useFocusQuery dan
 * useTodayData. Reload manual (mis. setelah toggle tugas) tidak boleh
 * mengembalikan status ke loading agar skeleton tidak muncul lagi.
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { initialQueryState, queryReducer } from '../../lib/queryState.ts';

const TASKS_AWAL = [{ id: 1, title: 'Laporan', isCompleted: false }];
const TASKS_SETELAH_TOGGLE = [{ id: 1, title: 'Laporan', isCompleted: true }];

describe('STATUS QUERY — pemuatan pertama vs reload', () => {
  test('skeleton (loading) hanya saat pemuatan pertama', () => {
    const awal = initialQueryState();
    assert.deepEqual(awal, { status: 'loading' });

    const siap = queryReducer(awal, { type: 'loaded', data: TASKS_AWAL });
    assert.deepEqual(siap, { status: 'ready', data: TASKS_AWAL });
  });

  test('toggle tugas memicu reload tanpa status loading dan data lama tetap tampil', () => {
    let state = initialQueryState();
    state = queryReducer(state, { type: 'loaded', data: TASKS_AWAL });

    const saatReload = queryReducer(state, { type: 'reload' });
    assert.equal(saatReload.status, 'ready', 'reload setelah toggle tidak boleh memunculkan skeleton');
    assert.equal(saatReload, state, 'data lama dipertahankan selama reload berjalan');

    const selesai = queryReducer(saatReload, { type: 'loaded', data: TASKS_SETELAH_TOGGLE });
    assert.deepEqual(selesai, { status: 'ready', data: TASKS_SETELAH_TOGGLE });
  });

  test('reload dari error tetap menampilkan error sampai berhasil', () => {
    let state = initialQueryState();
    state = queryReducer(state, { type: 'failed', message: 'database terkunci' });
    assert.deepEqual(state, { status: 'error', message: 'database terkunci' });

    const saatRetry = queryReducer(state, { type: 'reload' });
    assert.deepEqual(saatRetry, state);
  });
});
