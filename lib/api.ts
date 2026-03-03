const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

// ─── Backend wraps every response in ApiResponse<T> ─────────
export interface ApiResponse<T> {
  success: boolean;
  status_code: number;
  message: string;
  data: T;
  timestamp: string;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const res = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (!res.ok) {
    const error = await res.text().catch(() => "Unknown error");
    throw new Error(error || `Request failed with status ${res.status}`);
  }

  const text = await res.text();
  if (!text) return {} as T;

  const json = JSON.parse(text);

  // Unwrap ApiResponse envelope if present
  if (
    json !== null &&
    typeof json === "object" &&
    "success" in json &&
    "data" in json &&
    "status_code" in json
  ) {
    return json.data as T;
  }

  return json as T;
}

function buildQs(params: Record<string, string | number | boolean | undefined | null>): string {
  const qs = new URLSearchParams();
  for (const [key, val] of Object.entries(params)) {
    if (val !== undefined && val !== null && val !== "") {
      qs.set(key, String(val));
    }
  }
  return qs.toString();
}

// ─── Students ────────────────────────────────────────────────
export const studentsApi = {
  getAll: () => request<Student[]>("/api/students"),
  getById: (id: number) => request<Student>(`/api/students/${id}`),
  /**
   * Multi-field search: GET /api/students/multi-field
   * Params: pageNo, pageSize, sortBy (id,name,email,age), sortDir, id, name, age
   */
  getInPages: (params: StudentSearchParams) => {
    const qs = buildQs({
      pageNo: params.pageNo ?? 1,
      pageSize: params.pageSize ?? 10,
      sortBy: params.sortBy ?? "name",
      sortDir: params.sortDir ?? "ASC",
      id: params.id,
      name: params.name,
      email: params.email,
      age: params.age,
    });
    return request<PageResponse<Student>>(`/api/students/multi-field?${qs}`);
  },
  create: (data: CreateStudentPayload) =>
    request<Student>("/api/students", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: number, data: CreateStudentPayload) =>
    request<Student>(`/api/students/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  delete: (id: number) =>
    request<void>(`/api/students/${id}`, { method: "DELETE" }),
  enroll: (courseId: number, studentId: number) =>
    request<Course>("/api/students/enroll", {
      method: "PUT",
      body: JSON.stringify({ courseId, studentId }),
    }),
  unenroll: (courseId: number, studentId: number) =>
    request<Course>("/api/students/unenroll", {
      method: "PUT",
      body: JSON.stringify({ courseId, studentId }),
    }),
  getCourses: (id: number) =>
    request<Course[]>(`/api/students/get-courses/${id}`),
};

// ─── Profiles ────────────────────────────────────────────────
export const profilesApi = {
  getAll: () => request<Profile[]>("/api/profiles"),
  getById: (id: number) => request<Profile>(`/api/profiles/${id}`),
  /**
   * GET /api/profiles/list
   * Params: pageNo, pageSize, sortBy (id,bio,mobileNo,address), sortDir, search (by id,mobileNo)
   */
  getInPages: (params: ProfileSearchParams) => {
    const qs = buildQs({
      pageNo: params.pageNo ?? 1,
      pageSize: params.pageSize ?? 10,
      sortBy: params.sortBy ?? "id",
      sortDir: params.sortDir ?? "ASC",
      search: params.search,
    });
    return request<PageResponse<Profile>>(`/api/profiles/list?${qs}`);
  },
  create: (data: CreateProfilePayload) =>
    request<Profile>("/api/profiles", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: number, data: CreateProfilePayload) =>
    request<Profile>(`/api/profiles/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  delete: (id: number) =>
    request<void>(`/api/profiles/${id}`, { method: "DELETE" }),
};

// ─── Courses ─────────────────────────────────────────────────
export const coursesApi = {
  getAll: () => request<Course[]>("/api/courses"),
  getById: (id: number) => request<Course>(`/api/courses/${id}`),
  getStatistics: (courseId: number) =>
    request<PaymentStatistics>(`/api/courses/statistics/course/${courseId}`),
  getDuration: (id: number) =>
    request<string>(`/api/courses/get-course-duration/${id}`),
  /**
   * GET /api/courses/list
   * Params: pageNo, pageSize, sortBy (id,title,description,instructorName), sortDir, title (containing), instructorName (containing)
   */
  getInPages: (params: CourseSearchParams) => {
    const qs = buildQs({
      pageNo: params.pageNo ?? 1,
      pageSize: params.pageSize ?? 10,
      sortBy: params.sortBy ?? "id",
      sortDir: params.sortDir ?? "ASC",
      title: params.title,
      instructorName: params.instructorName,
    });
    return request<PageResponse<Course>>(`/api/courses/list?${qs}`);
  },
  create: (data: CreateCoursePayload) =>
    request<Course>("/api/courses", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: number, data: CreateCoursePayload) =>
    request<Course>(`/api/courses/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  delete: (id: number) =>
    request<void>(`/api/courses/${id}`, { method: "DELETE" }),
  addModule: (data: CreateModulePayload) =>
    request<Course>("/api/courses/add-module", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

// ─── Modules ─────────────────────────────────────────────────
export const modulesApi = {
  getById: (id: number) => request<Module>(`/api/modules/module/${id}`),
  getByCourseId: (courseId: number) =>
    request<Module[]>(`/api/modules/course/${courseId}`),
  /**
   * GET /api/modules/list
   * Params: pageNo, pageSize, sortBy (id,moduleName,duration), sortDir, moduleName (containing), minDuration, maxDuration
   */
  getInPages: (params: ModuleSearchParams) => {
    const qs = buildQs({
      pageNo: params.pageNo ?? 1,
      pageSize: params.pageSize ?? 10,
      sortBy: params.sortBy ?? "id",
      sortDir: params.sortDir ?? "ASC",
      moduleName: params.moduleName,
      minDuration: params.minDuration,
      maxDuration: params.maxDuration,
    });
    return request<PageResponse<Module>>(`/api/modules/list?${qs}`);
  },
  create: (data: CreateModulePayload) =>
    request<Module>("/api/modules", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: number, data: CreateModulePayload) =>
    request<Module>(`/api/modules/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  delete: (id: number) =>
    request<void>(`/api/modules/${id}`, { method: "DELETE" }),
};

// ─── Payments ────────────────────────────────────────────────
export const paymentsApi = {
  getById: (id: number) => request<Payment>(`/api/payments/${id}`),
  /**
   * GET /api/payments
   * Params: pageNo, pageSize, sortBy (id,amountPaid,currency,convertedAmountInInr,status,paymentDate,transactionId,studentId,courseId),
   *   sortDir, status (SUCCESS/FAILED/REFUNDED), minAmount, maxAmount, startTime, endTime (YYYY-MM-DDTHH:MM:SS)
   */
  getInPages: (params: PaymentSearchParams) => {
    const qs = buildQs({
      pageNo: params.pageNo ?? 1,
      pageSize: params.pageSize ?? 10,
      sortBy: params.sortBy ?? "id",
      sortDir: params.sortDir ?? "ASC",
      status: params.status,
      minAmount: params.minAmount,
      maxAmount: params.maxAmount,
      startTime: params.startTime,
      endTime: params.endTime,
    });
    return request<PageResponse<Payment>>(`/api/payments?${qs}`);
  },
  getByStudent: (studentId: number) =>
    request<Payment[]>(`/api/payments/student/${studentId}`),
  getByCourse: (courseId: number) =>
    request<Payment[]>(`/api/payments/course/${courseId}`),
  getByStatus: (status: string) =>
    request<Payment[]>(`/api/payments/status/${status}`),
};

// ─── Coupons ─────────────────────────────────────────────────
export const couponsApi = {
  /**
   * GET /api/coupons
   * Params: pageNo, pageSize, sortBy (code,discountPercentage,active,expiryDate), sortDir,
   *   name (coupon code containing), minPercentage, maxPercentage, isActive (true/false), expiryDate
   */
  getInPages: (params: CouponSearchParams) => {
    const qs = buildQs({
      pageNo: params.pageNo ?? 1,
      pageSize: params.pageSize ?? 10,
      sortBy: params.sortBy ?? "code",
      sortDir: params.sortDir ?? "ASC",
      name: params.code,
      minPercentage: params.minPercentage,
      maxPercentage: params.maxPercentage,
      isActive: params.isActive,
      expiryDate: params.expiryDate,
    });
    return request<PageResponse<Coupon>>(`/api/coupons?${qs}`);
  },
  create: (data: CreateCouponPayload) =>
    request<Coupon>("/api/coupons", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

// ─── Currency Rates ──────────────────────────────────────────
export const currencyApi = {
  getAll: () => request<CurrencyRate[]>("/api/currency-rates"),
  getByCode: (code: string) =>
    request<CurrencyRate>(`/api/currency-rates/${code}`),
  /**
   * GET /api/currency-rates
   * Params: pageNo, pageSize, sortBy (id,currencyCode,rateToInr), sortDir, search
   */
  getInPages: (params: CurrencySearchParams) => {
    const qs = buildQs({
      pageNo: params.pageNo ?? 1,
      pageSize: params.pageSize ?? 10,
      sortBy: params.sortBy ?? "id",
      sortDir: params.sortDir ?? "ASC",
      search: params.search,
    });
    return request<PageResponse<CurrencyRate>>(`/api/currency-rates?${qs}`);
  },
  create: (data: CreateCurrencyPayload) =>
    request<CurrencyRate>("/api/currency-rates", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (data: CreateCurrencyPayload) =>
    request<CurrencyRate>("/api/currency-rates", {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  delete: (currencyCode: string) =>
    request<void>(`/api/currency-rates/${currencyCode}`, { method: "DELETE" }),
};

// ─── Types ───────────────────────────────────────────────────
export interface PageParams {
  pageNo?: number;
  pageSize?: number;
  sortBy?: string;
  sortDir?: "ASC" | "DESC";
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  pageNo: number;
  pageSize: number;
  last: boolean;
}

export interface StudentSearchParams extends PageParams {
  id?: number;
  name?: string;
  email?: string;
  age?: number;
}

export interface ProfileSearchParams extends PageParams {
  search?: string;
}

export interface CourseSearchParams extends PageParams {
  title?: string;
  instructorName?: string;
}

export interface ModuleSearchParams extends PageParams {
  moduleName?: string;
  minDuration?: number;
  maxDuration?: number;
}

export interface PaymentSearchParams extends PageParams {
  status?: string;
  minAmount?: number;
  maxAmount?: number;
  startTime?: string;
  endTime?: string;
}

export interface CouponSearchParams extends PageParams {
  code?: string;
  minPercentage?: number;
  maxPercentage?: number;
  isActive?: boolean;
  expiryDate?: string;
}

export interface CurrencySearchParams extends PageParams {
  search?: string;
}

export interface Profile {
  id: number;
  bio: string;
  mobileNo: string;
  address: string;
  accountBalance?: number;
}

export interface Student {
  id: number;
  name: string;
  email: string;
  age: number;
  profile?: Profile;
  courses?: Course[];
}

export interface Course {
  id: number;
  title: string;
  description: string;
  instructorName: string;
  price?: number;
  currency?: string;
  modules?: Module[];
  students?: Student[];
}

export interface PaymentStatistics {
  revenue: number;
  enrollments: number;
  refunds: number;
}

export interface Module {
  id: number;
  moduleName: string;
  duration: number;
  courseId?: number;
}

export interface Payment {
  id: number;
  amountPaid: number;
  currency: string;
  convertedAmountInInr: number;
  status: "SUCCESS" | "FAILED" | "REFUNDED";
  paymentDate: string;
  transactionId: string;
  studentId: number;
  courseId: number;
}

export interface Coupon {
  id: number;
  code: string;
  discountPercentage: number;
  active: boolean;
  expiryDate: string;
}

export interface CurrencyRate {
  id: number;
  currencyCode: string;
  rateToInr: number;
}

export interface CreateStudentPayload {
  name: string;
  email: string;
  age: number;
  profileDto?: {
    bio: string;
    mobileNo: string;
    address: string;
    accountBalance?: number;
  };
}

export interface CreateProfilePayload {
  bio: string;
  mobileNo: string;
  address: string;
  accountBalance?: number;
}

export interface CreateCoursePayload {
  title: string;
  description: string;
  instructorName: string;
  price?: number;
  currency?: string;
}

export interface CreateModulePayload {
  moduleName: string;
  duration: number;
  courseId: number;
}

export interface CreateCouponPayload {
  code: string;
  discountPercentage: number;
  active: boolean;
  expiryDate: string;
}

export interface CreateCurrencyPayload {
  currencyCode: string;
  rateToInr: number;
}
