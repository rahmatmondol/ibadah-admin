export interface Juz {
    id: string;
    number: number;
    name: string;
    surahCount: number | null;
    startSurahNumber: number;
    startAyahNumber: number;
    endSurahNumber: number;
    endAyahNumber: number;
}

export interface Surah {
    id: string;
    number: number;
    name: string;
    englishName: string;
    englishNameTranslation: string;
    numberOfAyahs: number;
    revelationType: string;
}
