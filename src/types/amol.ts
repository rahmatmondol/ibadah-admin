export interface Category {
    id: string;
    name: string;
    description: string;
    imageUrl?: string | null;
}

export interface SubCategory {
    id: string;
    name: string;
    description: string | null;
    categoryId: string;
    imageUrl?: string | null;
    category?: Category;
}

export interface UserAmol {
    isCompleted: boolean;
    currentProgress: number;
    id: string;
}

export interface RelatedAmol {
    id: string;
    title: string;
    description: string | null;
    imageUrl: string | null;
    rewardPoints: number;
    _count: {
        userAmols: number;
    };
    participantCount: number;
    inWishlist: boolean;
}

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

export interface Dua {
    id: string;
    amolId: string;
    orderIndex: number;
    label: string;
    text: string;
    translation: string;
    reference: string;
    quranAyahId: string | null;
    surahNumber: number | null;
    ayahNumber: number | null;
    createdAt: string;
    updatedAt: string;
}

export interface Amol {
    id: string;
    categoryId: string;
    title: string;
    description: string | null;
    imageUrl: string | null;
    targetCount: number;
    targetUnit: string;
    rewardPoints: number;
    amolType: string;
    completionType: string;
    isActive: boolean;
    canGroup: boolean;
    createdBy: string;
    amolData: any | null;
    createdAt: string;
    updatedAt: string;
    subCategoryId: string | null;
    category: Category;
    _count: {
        userAmols: number;
    };
    participantCount: number;
    inWishlist: boolean;
    // Detail specific fields
    juzSelections?: any[];
    dhikr?: any | null;
    duas?: Dua[];
    userAmols?: UserAmol[];
    isJoined?: boolean;
    juzs?: Juz[] | null;
    relatedAmols?: RelatedAmol[];
}

export interface AmolResponse {
    success: boolean;
    message: string;
    data: {
        amols: Amol[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            pages: number;
        };
    };
}

export interface AmolDetailResponse {
    success: boolean;
    message: string;
    data: Amol;
}
