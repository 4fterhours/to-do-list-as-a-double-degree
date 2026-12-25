let pendingDay: number | null = null;

/** Menyimpan hari jadwal yang baru disimpan agar daftar Jadwal membuka hari itu. */
export function rememberScheduleDay(dayOfWeek: number): void {
  pendingDay =
    Number.isInteger(dayOfWeek) && dayOfWeek >= 0 && dayOfWeek <= 6 ? dayOfWeek : null;
}

/** Mengambil sekali hari yang diminta, lalu menghapusnya. */
export function takeRememberedScheduleDay(): number | null {
  const day = pendingDay;
  pendingDay = null;
  return day;
}
