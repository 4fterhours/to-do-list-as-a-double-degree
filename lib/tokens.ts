/**
 * lib/tokens.ts
 *
 * SATU-SATUNYA sumber nilai visual aplikasi.
 *
 * Isi file ini mengikuti blok "Token TypeScript" pada Design Brief sumber
 * (dokumentasi lengkap: DESIGN_BRIEF.md). Nama, bentuk objek, dan nilai
 * sengaja dibuat identik agar mudah diaudit baris per baris.
 *
 * Aturan pakai:
 * - Komponen tidak boleh memakai hex, ukuran font, jarak, atau radius literal.
 * - Referensikan token lewat nama semantik: colors.class.background,
 *   typography.taskTitle, spacing.lg, geometry.icon.
 * - Pemilihan light/dark ada di theme/useTheme.ts, bukan di file ini.
 */

import { Platform, type TextStyle } from 'react-native';

export const spacing = { none: 0, xxs: 4, xs: 7, sm: 11, md: 14, lg: 22, xl: 29, xxl: 36, xxxl: 43 } as const;

export const radius = { small: 8, label: 6, card: 20, frame: 32, pill: 999, large: 24 } as const;

export const typography = {
  title: { fontSize: 29, lineHeight: 36, fontWeight: '700' },
  course: { fontSize: 25, lineHeight: 32, fontWeight: '600' },
  section: { fontSize: 18, lineHeight: 25, fontWeight: '600' },
  time: { fontSize: 18, lineHeight: 25, fontWeight: '600' },
  taskTitle: { fontSize: 16, lineHeight: 23, fontWeight: '600' },
  body: { fontSize: 14, lineHeight: 22, fontWeight: '400' },
  bodyStrong: { fontSize: 14, lineHeight: 22, fontWeight: '600' },
  caption: { fontSize: 12, lineHeight: 18, fontWeight: '400' },
  label: { fontSize: 12, lineHeight: 14, fontWeight: '600', letterSpacing: 1.2 },
} as const;

/**
 * Stack web dipakai sebagai nilai `default` Platform.select (brief 04),
 * sekaligus fallback bila Platform.select mengembalikan undefined.
 * Platform.select bertipe `string | undefined`, karena itu tipenya ditegaskan.
 */
const webFontStack = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

export const fontFamily: string =
  Platform.select({
    ios: 'System',
    android: 'sans-serif',
    default: webFontStack,
  }) ?? webFontStack;

export const colors = {
  light: {
    background: '#FAFAF7', surface: '#FFFFFF', surfaceSubtle: '#F1F2ED',
    text: { primary: '#242C29', secondary: '#657069', muted: '#697267' },
    border: '#DEE3DB', accent: '#35634F',
    class: { background: '#E9F0E8', text: '#294D3D', border: '#CEDDCE' },
    info: { background: '#EDF1F5', text: '#465F76' },
    deadline: { background: '#FFF1DD', text: '#8C5319' },
    overdue: { background: '#FBEAE6', text: '#AA3D31' },
    complete: { background: '#E9F0E8', text: '#35634F' },
    pending: { background: '#F1F2ED', text: '#657069' },
    today: {
      background: '#F1F0EF',
      card: '#FFFFFF',
      textPrimary: '#111111',
      textMuted: '#77757A',
      darkCard: '#252525',
      darkCardText: '#FFFFFF',
      darkCardMuted: '#C4C4C3',
      accent: '#CBDC82',
      accentText: '#111111',
      buttonBackground: '#111111',
      buttonIcon: '#FFFFFF',
      skeleton: '#E4E2E0',
      skeletonOnDark: '#3A3A3A',
      divider: '#E3E1DE',
    },
  },
  dark: {
    background: '#171D1A', surface: '#202823', surfaceSubtle: '#252E28',
    text: { primary: '#EDF1E9', secondary: '#B0BBAF', muted: '#A1AFA2' },
    border: '#354138', accent: '#A7C6AB',
    class: { background: '#293D30', text: '#D8E8D4', border: '#405743' },
    info: { background: '#28343F', text: '#B8CCDE' },
    deadline: { background: '#3D3020', text: '#EDC18A' },
    overdue: { background: '#412A26', text: '#F2ADA1' },
    complete: { background: '#293D30', text: '#A7C6AB' },
    pending: { background: '#252E28', text: '#B0BBAF' },
    today: {
      background: '#171615',
      card: '#242321',
      textPrimary: '#F2F0EC',
      textMuted: '#A9A5A0',
      darkCard: '#0C0C0B',
      darkCardText: '#F7F5F1',
      darkCardMuted: '#CBC8C3',
      accent: '#CBDC82',
      accentText: '#111111',
      buttonBackground: '#F2F0EC',
      buttonIcon: '#171615',
      skeleton: '#2E2C29',
      skeletonOnDark: '#1E1E1D',
      divider: '#34322F',
    },
  },
} as const;

export type ThemeColors = typeof colors.light | typeof colors.dark;
export type ColorSchemeName = keyof typeof colors;

export const geometry = { frameWidth: 393, frameHeight: 852, borderWidth: 1, dividerWidth: 1, touchTarget: 48, icon: 20, iconSmall: 16, statusDot: 6, taskMarker: 20, heroMinimumHeight: 252, statusBarHeight: 44, statusSignal: 14, statusWifi: 15, statusBattery: 19, summaryIconContainer: 40, gestureWidth: 108, gestureHeight: 4 } as const;

export const elevation = { card: 0, row: 0 } as const;

/**
 * Scrim untuk dialog konfirmasi. Sebelumnya literal rgba ditulis langsung di
 * ConfirmDialog; dipisah ke token agar komponen tidak memuat nilai warna.
 */
export const overlay = { scrim: 'rgba(0, 0, 0, 0.45)' } as const;

/* ------------------------------------------------------------------------- */
/* Token tambahan (tidak ada di blok sumber — lihat DESIGN_BRIEF.md)         */
/* ------------------------------------------------------------------------- */

/**
 * Batas lebar untuk padding compact. Brief 09: "di bawah 360 dp padding 16".
 * Nilai 360 tidak tercantum di blok token sumber, tetapi dibutuhkan
 * implementasi responsif, jadi didefinisikan sekali di sini.
 */
export const breakpoint = { compactWidth: 360 } as const;

/**
 * Tabular figures untuk angka waktu. Brief 04 mewajibkan tabular-nums, namun
 * blok sumber tidak memuatnya sebagai token. Dipisah agar objek `typography`
 * tetap identik dengan sumber, dan tetap punya definisi yang jelas.
 */
export const tabularNumbers: Pick<TextStyle, 'fontVariant'> = { fontVariant: ['tabular-nums'] };

/**
 * Varian tipografi yang tidak ada di blok sumber, tetapi diwajibkan teks brief.
 *
 * `captionStrong` = brief 08 "caption weight 600" untuk badge. Blok sumber
 * hanya memuat `caption` berbobot 400. Ukuran dan line height diwarisi
 * langsung dari `typography.caption` sehingga tidak ada angka yang diduplikasi
 * dan nilainya tidak bisa melenceng dari sumber. Hanya weight yang ditimpa.
 *
 * Objek `typography` sendiri tidak diubah agar tetap identik dengan brief.
 */
export const typographyExtras = {
  captionStrong: {
    ...typography.caption,
    fontWeight: '600',
  },
} as const;

/* ------------------------------------------------------------------------- */
/* Token tampilan Hari Ini (design/app.html)                                 */
/* ------------------------------------------------------------------------- */

export const todayFontFamily = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
} as const;

export const todayTypography = {
  date: { fontSize: 14, lineHeight: 18 },
  headline: { fontSize: 31, lineHeight: 37, letterSpacing: -0.85 },
  cardLabel: { fontSize: 12, lineHeight: 15 },
  cardCourse: { fontSize: 23, lineHeight: 29, letterSpacing: -0.52 },
  cardMeta: { fontSize: 14, lineHeight: 18 },
  sectionTitle: { fontSize: 18, lineHeight: 24, letterSpacing: -0.3 },
  sectionLink: { fontSize: 14, lineHeight: 18 },
  scheduleTime: { fontSize: 18, lineHeight: 23 },
  scheduleCourse: { fontSize: 15, lineHeight: 21 },
  scheduleRoom: { fontSize: 14, lineHeight: 17 },
  taskTitle: { fontSize: 15, lineHeight: 21 },
  taskCourse: { fontSize: 14, lineHeight: 17 },
  deadlineChip: { fontSize: 12, lineHeight: 15 },
  deadlineText: { fontSize: 14, lineHeight: 17 },
  body: { fontSize: 14, lineHeight: 18 },
  errorTitle: { fontSize: 14, lineHeight: 19 },
  emptyTitle: { fontSize: 15, lineHeight: 21 },
  pageTitle: { fontSize: 22, lineHeight: 26, letterSpacing: -0.45 },
  fieldLabel: { fontSize: 14, lineHeight: 18 },
  input: { fontSize: 14, lineHeight: 18 },
  chip: { fontSize: 14, lineHeight: 18 },
  pillButton: { fontSize: 14, lineHeight: 18 },
  submitButton: { fontSize: 14, lineHeight: 20 },
  caption: { fontSize: 12, lineHeight: 15 },
  dayChip: { fontSize: 12, lineHeight: 14 },
} as const;

export const todaySpacing = {
  screenTop: 25,
  screenX: 18,
  screenBottom: 32,
  sectionGap: 25,
  headerGap: 7,
  topBarGap: 7,
  cardGap: 11,
  cardPadding: 18,
  cardInnerGap: 7,
  infoGap: 5,
  cardMetaGap: 11,
  darkCardPadding: 22,
  darkLabelGap: 11,
  darkMetaGap: 18,
  chipPaddingY: 5,
  chipPaddingX: 13,
  chipGap: 7,
  chipHeight: 40,
  chipPaddingHorizontal: 16,
  dayChipGap: 2,
  dayChipHeight: 44,
  dayChipPaddingX: 0,
  scheduleColumn: 68,
  scheduleGap: 18,
  pillButtonHeight: 44,
  pillButtonPaddingX: 18,
  inputHeight: 52,
  inputPaddingX: 18,
  submitHeight: 54,
  buttonGap: 11,
  fieldGap: 9,
  formRowMinHeight: 56,
  sheetPadding: 18,
  sheetOptionMinHeight: 52,
  checkboxSize: 24,
  rowGap: 13,
  retryPaddingX: 18,
} as const;

export const todaySheet = {
  topRadius: 28,
  optionRadius: 16,
  optionGap: 8,
  handleWidth: 40,
  handleHeight: 4,
} as const;
