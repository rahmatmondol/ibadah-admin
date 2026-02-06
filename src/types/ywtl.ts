export interface YwtlVideo {
    id: string;
    title: string;
    description: string | null;
    videoUrl: string;
    thumbnailUrl: string | null;
    duration: number | null;
    viewsCount: number;
    likesCount: number;
    commentsCount: number;
    isLiked?: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface YwtlComment {
    id: string;
    content: string;
    userId: string;
    videoId: string;
    user?: {
        id: string;
        firstName: string;
        lastName: string;
        profilePicture: string | null;
    };
    createdAt: string;
    updatedAt: string;
}

export interface YwtlResponse {
    success: boolean;
    message: string;
    data: {
        videos: YwtlVideo[];
        pagination?: {
            total: number;
            page: number;
            limit: number;
            pages: number;
        };
    };
}
