export interface Lesson {
  id: string;
  title: string;
  content: string;
  videoUrl?: string;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    tests: number;
    enrollments: number;
  };
}

export interface Test {
  id: string;
  lessonId: string;
  title: string;
  questions: TestQuestion[];
  passingScore: number;
  createdAt: string;
  updatedAt: string;
}

export interface TestQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
}

export interface AdminActivity {
  recentEnrollments: any[];
  testResults: any[];
  activeUsersCount: number;
}

export interface LmsResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface LessonsResponse {
  success: boolean;
  message?: string;
  data: {
    lessons: Lesson[];
    pagination: {
      total: number;
      pages: number;
      page: number;
      limit: number;
    };
  };
}
