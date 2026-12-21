import type { Difficulty } from '@/engine/sudoku';

export type Language = 'en' | 'tr';

export interface Translations {
  appName: string;
  tagline: string;
  difficulties: Record<Difficulty, string>;
  difficultyDescriptions: Record<Difficulty, string>;
  newGame: string;
  resumeGame: string;
  startGame: string;
  chooseDifficulty: string;
  undo: string;
  erase: string;
  notes: string;
  notesOn: string;
  notesOff: string;
  hint: string;
  pause: string;
  resume: string;
  pausedTitle: string;
  pausedSubtitle: string;
  mistakes: string;
  hintsUsed: string;
  time: string;
  settings: string;
  close: string;
  language: string;
  theme: string;
  themeOptions: {
    system: string;
    light: string;
    dark: string;
  };
  colorPalette: string;
  paletteOptions: {
    classic: string;
    ocean: string;
  };
  highlightErrors: string;
  highlightErrorsDesc: string;
  haptics: string;
  hapticsDesc: string;
  autoClearNotes: string;
  autoClearNotesDesc: string;
  adFreeNotice: string;
  stats: string;
  gamesWon: string;
  bestTime: string;
  currentStreak: string;
  noBestTime: string;
  puzzleSolved: string;
  congratulations: string;
  solvedSummary: string;
  playAgain: string;
  restartPuzzle: string;
  resetStats: string;
  resetStatsConfirm: string;
  cancel: string;
  confirm: string;
  cellLabel: {
    row: string;
    col: string;
    value: string;
    empty: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'Duru Sudoku',
    tagline: 'Ad-free • Offline • Tablet Edition',
    difficulties: {
      easy: 'Easy',
      medium: 'Medium',
      hard: 'Hard',
    },
    difficultyDescriptions: {
      easy: '40–44 clues • Relaxed warm-up',
      medium: '32–35 clues • Balanced challenge',
      hard: '25–28 clues • Deep logical deduction',
    },
    newGame: 'New Game',
    resumeGame: 'Resume',
    startGame: 'Start Puzzle',
    chooseDifficulty: 'Choose Difficulty',
    undo: 'Undo',
    erase: 'Erase',
    notes: 'Notes',
    notesOn: 'ON',
    notesOff: 'OFF',
    hint: 'Hint',
    pause: 'Pause',
    resume: 'Resume',
    pausedTitle: 'Game Paused',
    pausedSubtitle: 'Take a break—your progress is saved locally.',
    mistakes: 'Mistakes',
    hintsUsed: 'Hints',
    time: 'Time',
    settings: 'Settings',
    close: 'Close',
    language: 'Language',
    theme: 'Appearance',
    themeOptions: {
      system: 'System',
      light: 'Light',
      dark: 'Dark',
    },
    colorPalette: 'Color Palette',
    paletteOptions: {
      classic: 'Classic',
      ocean: 'Ocean Blue',
    },
    highlightErrors: 'Show Wrong Digits',
    highlightErrorsDesc: 'Highlight numbers that do not match the solution',
    haptics: 'Touch Haptics',
    hapticsDesc: 'Subtle vibration feedback when tapping cells',
    autoClearNotes: 'Auto-Clear Notes',
    autoClearNotesDesc: 'Remove matching candidate notes when placing a digit',
    adFreeNotice: '100% Ad-Free & Offline — no trackers, no banners, no interruptions.',
    stats: 'Statistics',
    gamesWon: 'Won',
    bestTime: 'Best',
    currentStreak: 'Streak',
    noBestTime: '—',
    puzzleSolved: 'Puzzle Solved!',
    congratulations: 'Clean solve—well played.',
    solvedSummary: 'Completed in',
    playAgain: 'New Puzzle',
    restartPuzzle: 'Restart Current',
    resetStats: 'Reset Statistics',
    resetStatsConfirm: 'Clear all saved win counts and best times?',
    cancel: 'Cancel',
    confirm: 'Reset',
    cellLabel: {
      row: 'Row',
      col: 'Column',
      value: 'Value',
      empty: 'Empty',
    },
  },
  tr: {
    appName: 'Duru Sudoku',
    tagline: 'Reklamsız • Çevrimdışı • Tablet Sürümü',
    difficulties: {
      easy: 'Kolay',
      medium: 'Orta',
      hard: 'Zor',
    },
    difficultyDescriptions: {
      easy: '40–44 ipucu • Rahat başlangıç',
      medium: '32–35 ipucu • Dengeli mücadele',
      hard: '25–28 ipucu • İleri düzey mantık',
    },
    newGame: 'Yeni Oyun',
    resumeGame: 'Devam Et',
    startGame: 'Bulmacaya Başla',
    chooseDifficulty: 'Zorluk Seç',
    undo: 'Geri Al',
    erase: 'Sil',
    notes: 'Notlar',
    notesOn: 'AÇIK',
    notesOff: 'KAPALI',
    hint: 'İpucu',
    pause: 'Duraklat',
    resume: 'Devam Et',
    pausedTitle: 'Oyun Duraklatıldı',
    pausedSubtitle: 'Mola verebilirsiniz—ilerlemeniz cihazda güvenle saklanır.',
    mistakes: 'Hata',
    hintsUsed: 'İpucu',
    time: 'Süre',
    settings: 'Ayarlar',
    close: 'Kapat',
    language: 'Dil',
    theme: 'Görünüm',
    themeOptions: {
      system: 'Sistem',
      light: 'Açık',
      dark: 'Koyu',
    },
    colorPalette: 'Renk Paleti',
    paletteOptions: {
      classic: 'Klasik',
      ocean: 'Okyanus Mavisi',
    },
    highlightErrors: 'Yanlış Rakamları Göster',
    highlightErrorsDesc: 'Çözümle uyuşmayan rakamları kırmızıyla vurgula',
    haptics: 'Dokunma Titreşimi',
    hapticsDesc: 'Hücrelere dokunurken hafif titreşim geri bildirimi',
    autoClearNotes: 'Notları Otomatik Temizle',
    autoClearNotesDesc: 'Rakam yerleştirince ilgili satır, sütun ve kutu notlarını sil',
    adFreeNotice: '%100 Reklamsız ve Çevrimdışı — takipçi yok, reklam yok, kesinti yok.',
    stats: 'İstatistikler',
    gamesWon: 'Kazanılan',
    bestTime: 'En İyi',
    currentStreak: 'Seri',
    noBestTime: '—',
    puzzleSolved: 'Bulmaca Çözüldü!',
    congratulations: 'Harika iş—tebrikler.',
    solvedSummary: 'Tamamlanma süresi',
    playAgain: 'Yeni Bulmaca',
    restartPuzzle: 'Baştan Başla',
    resetStats: 'İstatistikleri Sıfırla',
    resetStatsConfirm: 'Tüm kazanma sayıları ve en iyi süreler silinsin mi?',
    cancel: 'Vazgeç',
    confirm: 'Sıfırla',
    cellLabel: {
      row: 'Satır',
      col: 'Sütun',
      value: 'Değer',
      empty: 'Boş',
    },
  },
};
