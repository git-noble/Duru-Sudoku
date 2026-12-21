import type { Difficulty, GameMode } from '@/engine/sudoku';

export type Language = 'en' | 'tr';

export interface Translations {
  appName: string;
  tagline: string;
  gameModes: Record<GameMode, string>;
  gameModeDescriptions: Record<GameMode, string>;
  chooseMode: string;
  difficulties: Record<Difficulty, string>;
  difficultyDescriptions: Record<GameMode, Record<Difficulty, string>>;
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
  useLetters: string;
  useLettersDesc: string;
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
    gameModes: {
      classic9: '9×9 Classic',
      grid12: '12×12 Large',
      grid16: '16×16 Mega',
      samurai: 'Samurai',
    },
    gameModeDescriptions: {
      classic9: 'Standard 9×9 grid',
      grid12: '3×4 boxes • 12 symbols',
      grid16: '4×4 boxes • 16 symbols',
      samurai: '5 overlapping 9×9 grids',
    },
    chooseMode: 'Board Mode',
    difficulties: {
      easy: 'Easy',
      medium: 'Medium',
      hard: 'Hard',
    },
    difficultyDescriptions: {
      classic9: {
        easy: '40–44 clues • Relaxed warm-up',
        medium: '32–35 clues • Balanced challenge',
        hard: '25–28 clues • Deep logical deduction',
      },
      grid12: {
        easy: '76–84 clues • Smooth 12×12 flow',
        medium: '62–70 clues • Balanced 12×12 logic',
        hard: '50–58 clues • Challenging 12×12 grid',
      },
      grid16: {
        easy: '146–158 clues • Approachable Mega grid',
        medium: '120–132 clues • Steady 16×16 deduction',
        hard: '98–110 clues • Master-level Mega grid',
      },
      samurai: {
        easy: '185–205 clues • Relaxed 5-grid journey',
        medium: '150–170 clues • Interlocking strategy',
        hard: '120–140 clues • Endurance Samurai challenge',
      },
    },
    newGame: 'New Game',
    resumeGame: 'Resume',
    startGame: 'Start Puzzle',
    chooseDifficulty: 'New Puzzle',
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
    highlightErrorsDesc: 'Highlight entries that do not match the solution',
    haptics: 'Touch Haptics',
    hapticsDesc: 'Subtle vibration feedback when tapping cells',
    autoClearNotes: 'Auto-Clear Notes',
    autoClearNotesDesc: 'Remove matching candidate notes when placing a symbol',
    useLetters: 'Use Letters for 10+ (A–G)',
    useLettersDesc: 'Show A–G instead of 10–16 in 12×12 and 16×16 modes',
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
    gameModes: {
      classic9: '9×9 Klasik',
      grid12: '12×12 Büyük',
      grid16: '16×16 Dev',
      samurai: 'Samuray',
    },
    gameModeDescriptions: {
      classic9: 'Standart 9×9 ızgara',
      grid12: '3×4 kutular • 12 sembol',
      grid16: '4×4 kutular • 16 sembol',
      samurai: '5 kesişen 9×9 ızgara',
    },
    chooseMode: 'Oyun Modu',
    difficulties: {
      easy: 'Kolay',
      medium: 'Orta',
      hard: 'Zor',
    },
    difficultyDescriptions: {
      classic9: {
        easy: '40–44 ipucu • Rahat başlangıç',
        medium: '32–35 ipucu • Dengeli mücadele',
        hard: '25–28 ipucu • İleri düzey mantık',
      },
      grid12: {
        easy: '76–84 ipucu • Akıcı 12×12 başlangıç',
        medium: '62–70 ipucu • Dengeli 12×12 mantığı',
        hard: '50–58 ipucu • Zorlu 12×12 bulmacası',
      },
      grid16: {
        easy: '146–158 ipucu • Rahat Dev ızgara',
        medium: '120–132 ipucu • Dengeli 16×16 çıkarım',
        hard: '98–110 ipucu • Usta seviye Dev ızgara',
      },
      samurai: {
        easy: '185–205 ipucu • Rahat 5 ızgaralı oyun',
        medium: '150–170 ipucu • Kesişen blok stratejisi',
        hard: '120–140 ipucu • Dayanıklılık gerektiren Samuray',
      },
    },
    newGame: 'Yeni Oyun',
    resumeGame: 'Devam Et',
    startGame: 'Bulmacaya Başla',
    chooseDifficulty: 'Yeni Bulmaca',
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
    highlightErrors: 'Yanlışları Göster',
    highlightErrorsDesc: 'Çözümle uyuşmayan girişleri kırmızıyla vurgula',
    haptics: 'Dokunma Titreşimi',
    hapticsDesc: 'Hücrelere dokunurken hafif titreşim geri bildirimi',
    autoClearNotes: 'Notları Otomatik Temizle',
    autoClearNotesDesc: 'Sembol yerleştirince ilgili satır, sütun ve kutu notlarını sil',
    useLetters: '10+ İçin Harf Kullan (A–G)',
    useLettersDesc: '12×12 ve 16×16 modlarında 10–16 yerine A–G harflerini göster',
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
