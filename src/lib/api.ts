import Cookies from "js-cookie"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000/api/v1/'

type RequestMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'

interface ApiRequestOptions {
  method?: RequestMethod
  body?: any
  headers?: Record<string, string>
  params?: Record<string, string | number>
}

async function fetchWithAuth<T>(endpoint: string, options: ApiRequestOptions = {}): Promise<T> {
  const { method = 'GET', body, headers = {}, params } = options
  const token = Cookies.get("accessToken")

  const defaultHeaders: Record<string, string> = {
    // 'Content-Type': 'application/json', // Handled dynamically for FormData
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  }
  
  // If body is not FormData, set Content-Type to application/json
  if (!(body instanceof FormData)) {
      defaultHeaders['Content-Type'] = 'application/json';
  }

  let url = `${API_BASE_URL}${endpoint}`

  if (params) {
    const searchParams = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            searchParams.append(key, String(value))
        }
    })
    const queryString = searchParams.toString()
    if (queryString) {
        url += `?${queryString}`
    }
  }

  const response = await fetch(url, {
    method,
    headers: defaultHeaders,
    body: body instanceof FormData ? body : (body ? JSON.stringify(body) : undefined),
  })

  const result = await response.json()

  // You can handle global errors here (e.g. 401 Unauthorized to trigger logout)
  // if (response.status === 401) { ... }

  if (!response.ok && !result.success) {
      throw new Error(result.message || `Request failed with status ${response.status}`)
  }

  return result
}

export const apiService = {
    get: <T>(endpoint: string, params?: Record<string, string | number | undefined>) => 
        fetchWithAuth<T>(endpoint, { method: 'GET', params: params as any }),
    
    post: <T>(endpoint: string, body: any) => 
        fetchWithAuth<T>(endpoint, { method: 'POST', body }),
        
    put: <T>(endpoint: string, body: any) => 
        fetchWithAuth<T>(endpoint, { method: 'PUT', body }),
        
    delete: <T>(endpoint: string) => 
        fetchWithAuth<T>(endpoint, { method: 'DELETE' }),

    download: async (endpoint: string, filename: string) => {
        const token = Cookies.get("accessToken")
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            headers: {
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            }
        })
        if (!response.ok) throw new Error('Download failed')
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = filename
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
    }
}

export const amolService = {
    getAll: (page: number = 1, limit: number = 20) => 
        apiService.get<any>('admin/amols', { page, limit }),
    
    getById: (id: string) =>
        apiService.get<any>(`admin/amols/${id}`),

    create: (data: any) =>
        apiService.post<any>('admin/amols', data),
    
    update: (id: string, data: any) =>
        apiService.put<any>(`admin/amols/${id}`, data),

    delete: (id: string) =>
        apiService.delete<any>(`admin/amols/${id}`),

    bulkImport: (formData: FormData) =>
        apiService.post<any>('admin/amols/bulk-import', formData),

    bulkValidate: (formData: FormData) =>
        apiService.post<any>('admin/amols/bulk-import/validate', formData),

    bulkConfirm: (items: any[]) =>
        apiService.post<any>('admin/amols/bulk-import/confirm', { items }),

    exportAll: () =>
        apiService.download('admin/amols/export', `amols_export_${new Date().toISOString().split('T')[0]}.csv`),

    downloadExample: () =>
        apiService.download('admin/amols/example-csv', 'amol_import_example.csv'),
}

export const lmsService = {
    // Lessons
    getLessons: (page: number = 1, limit: number = 20, search?: string) => 
        apiService.get<any>('lms/lessons', { page, limit, search }),
    
    getLessonById: (id: string) =>
        apiService.get<any>(`lms/lessons/${id}`),

    createLesson: (data: any) =>
        apiService.post<any>('lms/lessons', data),
    
    updateLesson: (id: string, data: any) =>
        apiService.put<any>(`lms/lessons/${id}`, data),

    deleteLesson: (id: string) =>
        apiService.delete<any>(`lms/lessons/${id}`),

    bulkImport: (formData: FormData) =>
        apiService.post<any>('lms/lessons/bulk-import', formData),

    bulkValidate: (formData: FormData) =>
        apiService.post<any>('lms/lessons/bulk-import/validate', formData),

    bulkConfirm: (items: any[]) =>
        apiService.post<any>('lms/lessons/bulk-import/confirm', { items }),

    exportAll: () =>
        apiService.download('lms/lessons/export', `lms_lessons_export_${new Date().toISOString().split('T')[0]}.csv`),

    downloadExample: () =>
        apiService.download('lms/lessons/example-csv', 'lms_lessons_import_example.csv'),

    // Tests
    createTest: (lessonId: string, data: any) =>
        apiService.post<any>(`lms/lessons/${lessonId}/tests`, data),

    getTestById: (testId: string) =>
        apiService.get<any>(`lms/tests/${testId}`),

    updateTest: (testId: string, data: any) =>
        apiService.put<any>(`lms/tests/${testId}`, data),
    
    deleteTest: (testId: string) =>
        apiService.delete<any>(`lms/tests/${testId}`),

    // Admin Activity & Tasks
    getAdminActivity: () =>
        apiService.get<any>('lms/admin/activity'),

    getLessonEnrollments: (lessonId: string) =>
        apiService.get<any>(`lms/lessons/${lessonId}/enrollments`),

    assignTask: (data: any) =>
        apiService.post<any>('lms/admin/tasks', data),
}

export const subscriptionService = {
    // Plans
    getPlans: () => 
        apiService.get<any>('subscriptions/plans'),
    
    getAdminPlans: () =>
        apiService.get<any>('subscriptions/admin/plans'),

    getPlanById: (planId: string) =>
        apiService.get<any>(`subscriptions/admin/plans/${planId}`),

    createPlan: (data: any) =>
        apiService.post<any>('subscriptions/admin/plans', data),

    updatePlan: (planId: string, data: any) =>
        apiService.put<any>(`subscriptions/admin/plans/${planId}`, data),

    deletePlan: (planId: string) =>
        apiService.delete<any>(`subscriptions/admin/plans/${planId}`),

    // Subscriptions
    getAllSubscriptions: (page: number = 1, limit: number = 20) =>
        apiService.get<any>('subscriptions/admin/list', { page, limit }),

    // Transactions
    getAllTransactions: (page: number = 1, limit: number = 20, status?: string) =>
        apiService.get<any>('subscriptions/admin/transactions', { page, limit, status }),
}

export const categoryService = {
    getAll: (includeChildren: boolean = false) =>
        apiService.get<any>('admin/categories', { includeChildren: includeChildren ? 'true' : 'false' }),
    
    getById: (id: string) =>
        apiService.get<any>(`admin/categories/${id}`),

    create: (data: any) =>
        apiService.post<any>('admin/categories', data),
    
    update: (id: string, data: any) =>
        apiService.put<any>(`admin/categories/${id}`, data),
    
    delete: (id: string) =>
        apiService.delete<any>(`admin/categories/${id}`),
        
    getSubCategories: (categoryId: string) =>
        apiService.get<any>(`admin/categories/${categoryId}/subcategories`),
}

export const subCategoryService = {
    getAll: () =>
        apiService.get<any>('admin/subcategories'),

    getById: (id: string) =>
        apiService.get<any>(`admin/subcategories/${id}`),

    create: (data: any) =>
        apiService.post<any>('admin/subcategories', data),

    update: (id: string, data: any) =>
        apiService.put<any>(`admin/subcategories/${id}`, data),

    delete: (id: string) =>
        apiService.delete<any>(`admin/subcategories/${id}`),
}

export const quranService = {
    getJuzs: () =>
        apiService.get<any>('admin/quran/juzs'),
    
    getSurahs: () =>
        apiService.get<any>('quran/surahs'),
        
    getAyahsBySurah: (surahNumber: number) =>
        apiService.get<any>(`amols/quran/surah/${surahNumber}/ayahs`),

    updateJuzMetadata: (number: number, data: any) =>
        apiService.put<any>(`admin/quran/juz/${number}/metadata`, data),

    updateSurahMetadata: (number: number, data: any) =>
        apiService.put<any>(`admin/quran/surah/${number}/metadata`, data),

    importJuz: (number: number) =>
        apiService.post<any>(`admin/quran/import/editions/quran-uthmani/juz/${number}`, {}),
}

export const authService = {
    login: (credentials: any) =>
        apiService.post<any>('auth/login', credentials)
}

export const ywtlService = {
    getAll: (page: number = 1, limit: number = 10) =>
        apiService.get<any>('ywtl', { page, limit }),
    
    getById: (id: string) =>
        apiService.get<any>(`ywtl/${id}`),

    create: (data: FormData) =>
        fetchWithAuth<any>('ywtl', { method: 'POST', body: data }),
    
    delete: (id: string) =>
        apiService.delete<any>(`ywtl/${id}`),
        
    toggleLike: (id: string) =>
        apiService.post<any>(`ywtl/${id}/like`, {}),

    getComments: (videoId: string, page: number = 1, limit: number = 20) =>
        apiService.get<any>(`ywtl/${videoId}/comments`, { page, limit }),

    deleteComment: (commentId: string) =>
        apiService.delete<any>(`ywtl/comments/${commentId}`),
}

export const masjidService = {
    getAll: (page: number = 1, limit: number = 20, status?: string, search?: string) => {
        const params: any = { page, limit }
        if (status && status !== 'ALL') params.status = status
        if (search) params.search = search
        return apiService.get<any>('masjids/admin/list', params)
    },

    approve: (id: string) =>
        apiService.put<any>(`masjids/${id}/approve`, {}),

    getById: (id: string) =>
        apiService.get<any>(`masjids/${id}`)
}

export const userService = {
    getAll: (page: number = 1, limit: number = 20, accountType?: string, search?: string) => {
        const params: any = { page, limit }
        if (accountType && accountType !== 'ALL') params.accountType = accountType
        if (search) params.search = search
        return apiService.get<any>('users/admin/list', params)
    },

    getStats: () =>
        apiService.get<any>('users/admin/stats'),

    changeAccountType: (userId: string, accountType: string) =>
        apiService.put<any>(`users/admin/${userId}/account-type`, { accountType }),
}

export const dashboardService = {
    getStats: () =>
        apiService.get<any>('dashboard/stats'),
}
