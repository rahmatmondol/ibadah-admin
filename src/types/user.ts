export interface User {
    id: string;
    firstName?: string;
    lastName?: string;
    email: string;
    accountType: 'INDIVIDUAL' | 'PARENTS' | 'CHILD' | 'ADMIN';
    createdAt: string;
    isActive: boolean;
}

export interface UserStats {
    totalUsers: number;
    activeUsers: number;
    byAccountType: {
        INDIVIDUAL: number;
        PARENTS: number;
        CHILD: number;
        ADMIN?: number;
    };
    newUsersLast30Days: number;
}

export interface UserResponse {
    success: boolean;
    message: string;
    data: {
        users: User[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            pages: number;
        };
    };
}
