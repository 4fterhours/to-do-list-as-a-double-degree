/**
 * tests/lib/scheduleDay.test.mjs
 *
 * Domain: pemilihan hari di layar Jadwal setelah jadwal disimpan.
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import {
  rememberScheduleDay,
  takeRememberedScheduleDay,
} from '../../lib/scheduleDay.ts';

describe('HARI JADWAL YANG BARU DISIMPAN', () => {
  test('hari yang disimpan dikembalikan sekali lalu dibersihkan', () => {
    rememberScheduleDay(3);
    assert.equal(takeRememberedScheduleDay(), 3);
    assert.equal(takeRememberedScheduleDay(), null);
  });

  test('tanpa hari tersimpan, hasilnya null', () => {
    assert.equal(takeRememberedScheduleDay(), null);
  });

  test('hari di luar 0–6 diabaikan', () => {
    rememberScheduleDay(7);
    assert.equal(takeRememberedScheduleDay(), null);

    rememberScheduleDay(1.5);
    assert.equal(takeRememberedScheduleDay(), null);

    rememberScheduleDay(Number.NaN);
    assert.equal(takeRememberedScheduleDay(), null);
  });
});
