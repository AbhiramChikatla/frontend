import type { Student, Course, Module, Payment, Coupon, CurrencyRate } from "./api";

export const mockStudents: Student[] = [
  { id: 1, name: "Aarav Sharma", email: "aarav@gmail.com", age: 21, profile: { id: 1, bio: "Full-stack developer", mobileNo: "9876543210", address: "Mumbai", accountBalance: 5000 }, courses: [] },
  { id: 2, name: "Priya Patel", email: "priya@gmail.com", age: 22, profile: { id: 2, bio: "Data science enthusiast", mobileNo: "8765432109", address: "Pune", accountBalance: 3500 }, courses: [] },
  { id: 3, name: "Rohan Kumar", email: "rohan@gmail.com", age: 20, profile: { id: 3, bio: "Backend engineer", mobileNo: "7654321098", address: "Delhi", accountBalance: 8000 }, courses: [] },
  { id: 4, name: "Neha Gupta", email: "neha@gmail.com", age: 23, profile: { id: 4, bio: "Cloud architect", mobileNo: "6543210987", address: "Bangalore", accountBalance: 2200 }, courses: [] },
  { id: 5, name: "Vikram Singh", email: "vikram@gmail.com", age: 24, profile: { id: 5, bio: "DevOps specialist", mobileNo: "5432109876", address: "Hyderabad", accountBalance: 4100 }, courses: [] },
  { id: 6, name: "Ananya Joshi", email: "ananya@gmail.com", age: 19, profile: { id: 6, bio: "Frontend developer", mobileNo: "4321098765", address: "Chennai", accountBalance: 6700 }, courses: [] },
  { id: 7, name: "Karan Mehta", email: "karan@gmail.com", age: 22, profile: { id: 7, bio: "Mobile developer", mobileNo: "3210987654", address: "Kolkata", accountBalance: 1500 }, courses: [] },
  { id: 8, name: "Divya Reddy", email: "divya@gmail.com", age: 21, profile: { id: 8, bio: "ML engineer", mobileNo: "2109876543", address: "Jaipur", accountBalance: 9200 }, courses: [] },
];

export const mockCourses: Course[] = [
  { id: 1, title: "Spring Boot Masterclass", description: "Complete guide to Java Spring Boot framework", instructorName: "Rahul Verma", price: 1499, currency: "INR" },
  { id: 2, title: "React & Next.js", description: "Modern frontend development with React 19", instructorName: "Priya Nair", price: 1299, currency: "INR" },
  { id: 3, title: "Python for Data Science", description: "Data analysis, ML and AI with Python", instructorName: "Amit Shah", price: 999, currency: "INR" },
  { id: 4, title: "DevOps & Cloud Computing", description: "AWS, Docker, Kubernetes deployment", instructorName: "Sneha Iyer", price: 1799, currency: "INR" },
  { id: 5, title: "Rust Systems Programming", description: "Low-level systems programming with Rust", instructorName: "Anish Varma", price: 1199, currency: "INR" },
  { id: 6, title: "PostgreSQL Deep Dive", description: "Advanced database design and optimization", instructorName: "Kavitha Rao", price: 899, currency: "INR" },
];

export const mockModules: Module[] = [
  { id: 1, moduleName: "Introduction to Spring", duration: 45, courseId: 1 },
  { id: 2, moduleName: "Dependency Injection", duration: 60, courseId: 1 },
  { id: 3, moduleName: "REST API Design", duration: 90, courseId: 1 },
  { id: 4, moduleName: "React Fundamentals", duration: 50, courseId: 2 },
  { id: 5, moduleName: "Hooks & State Management", duration: 75, courseId: 2 },
  { id: 6, moduleName: "Next.js App Router", duration: 80, courseId: 2 },
  { id: 7, moduleName: "NumPy & Pandas", duration: 60, courseId: 3 },
  { id: 8, moduleName: "Machine Learning Basics", duration: 120, courseId: 3 },
  { id: 9, moduleName: "Docker Essentials", duration: 55, courseId: 4 },
  { id: 10, moduleName: "Kubernetes Orchestration", duration: 90, courseId: 4 },
];

export const mockPayments: Payment[] = [
  { id: 1, amountPaid: 1499, currency: "INR", convertedAmountInInr: 1499, status: "SUCCESS", paymentDate: "2026-02-20T10:30:00", transactionId: "TXN001", studentId: 1, courseId: 1 },
  { id: 2, amountPaid: 15, currency: "USD", convertedAmountInInr: 1260, status: "SUCCESS", paymentDate: "2026-02-21T14:15:00", transactionId: "TXN002", studentId: 2, courseId: 2 },
  { id: 3, amountPaid: 999, currency: "INR", convertedAmountInInr: 999, status: "FAILED", paymentDate: "2026-02-22T09:45:00", transactionId: "TXN003", studentId: 3, courseId: 3 },
  { id: 4, amountPaid: 20, currency: "USD", convertedAmountInInr: 1680, status: "SUCCESS", paymentDate: "2026-02-23T16:20:00", transactionId: "TXN004", studentId: 4, courseId: 4 },
  { id: 5, amountPaid: 1199, currency: "INR", convertedAmountInInr: 1199, status: "REFUNDED", paymentDate: "2026-02-24T11:00:00", transactionId: "TXN005", studentId: 5, courseId: 5 },
  { id: 6, amountPaid: 10, currency: "EUR", convertedAmountInInr: 924, status: "SUCCESS", paymentDate: "2026-02-25T13:30:00", transactionId: "TXN006", studentId: 6, courseId: 6 },
  { id: 7, amountPaid: 1299, currency: "INR", convertedAmountInInr: 1299, status: "SUCCESS", paymentDate: "2026-02-26T08:00:00", transactionId: "TXN007", studentId: 7, courseId: 2 },
  { id: 8, amountPaid: 1799, currency: "INR", convertedAmountInInr: 1799, status: "SUCCESS", paymentDate: "2026-02-27T17:45:00", transactionId: "TXN008", studentId: 8, courseId: 4 },
];

export const mockCoupons: Coupon[] = [
  { id: 1, code: "WELCOME10", discountPercentage: 10, active: true, expiryDate: "2026-12-31T23:59:59" },
  { id: 2, code: "NEWYEAR25", discountPercentage: 25, active: true, expiryDate: "2026-06-30T23:59:59" },
  { id: 3, code: "SPRING15", discountPercentage: 15, active: false, expiryDate: "2026-03-31T23:59:59" },
  { id: 4, code: "FLASH50", discountPercentage: 50, active: true, expiryDate: "2026-04-15T23:59:59" },
];

export const mockCurrencyRates: CurrencyRate[] = [
  { id: 1, currencyCode: "INR", rateToInr: 1 },
  { id: 2, currencyCode: "USD", rateToInr: 84 },
  { id: 3, currencyCode: "EUR", rateToInr: 92.4 },
  { id: 4, currencyCode: "GBP", rateToInr: 107.5 },
  { id: 5, currencyCode: "JPY", rateToInr: 0.56 },
];
