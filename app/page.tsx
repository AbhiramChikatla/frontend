"use client";

import useSWR from "swr";
import Link from "next/link";
import {
  GraduationCap,
  BookOpen,
  Puzzle,
  CreditCard,
  TrendingUp,
  DollarSign,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import {
  studentsApi,
  coursesApi,
  modulesApi,
  paymentsApi,
  type Student,
  type Course,
  type Module,
  type Payment,
  type PageResponse,
} from "@/lib/api";

export default function DashboardPage() {
  const { data: studentsData, isLoading: loadingStudents } = useSWR<PageResponse<Student>>(
    "dashboard-students",
    () => studentsApi.getInPages({ pageNo: 1, pageSize: 5, sortBy: "name", sortDir: "ASC" })
  );
  const { data: coursesData, isLoading: loadingCourses } = useSWR<PageResponse<Course>>(
    "dashboard-courses",
    () => coursesApi.getInPages({ pageNo: 1, pageSize: 5, sortBy: "id", sortDir: "DESC" })
  );
  const { data: modulesData } = useSWR<PageResponse<Module>>(
    "dashboard-modules",
    () => modulesApi.getInPages({ pageNo: 1, pageSize: 1 })
  );
  const { data: paymentsData, isLoading: loadingPayments } = useSWR<PageResponse<Payment>>(
    "dashboard-payments",
    () => paymentsApi.getInPages({ pageNo: 1, pageSize: 5, sortBy: "id", sortDir: "DESC" })
  );

  const totalStudents = studentsData?.totalElements ?? 0;
  const totalCourses = coursesData?.totalElements ?? 0;
  const totalModules = modulesData?.totalElements ?? 0;
  const recentPayments = paymentsData?.content ?? [];
  const recentCourses = coursesData?.content ?? [];

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Dashboard"
        description="Overview of your learning management platform"
      />

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Students"
          value={loadingStudents ? "..." : totalStudents}
          subtitle="Active learners"
          icon={GraduationCap}
        />
        <StatCard
          title="Total Courses"
          value={loadingCourses ? "..." : totalCourses}
          subtitle={`${totalModules} modules total`}
          icon={BookOpen}
        />
        <StatCard
          title="Total Modules"
          value={totalModules}
          subtitle="Across all courses"
          icon={Puzzle}
        />
        <StatCard
          title="Total Payments"
          value={loadingPayments ? "..." : paymentsData?.totalElements ?? 0}
          subtitle="All transactions"
          icon={DollarSign}
        />
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Payments */}
        <Card className="border-border">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold text-foreground">
                Recent Payments
              </CardTitle>
              <Link href="/payments">
                <Button variant="ghost" size="sm" className="gap-1 text-xs text-muted-foreground">
                  View all
                  <ArrowRight className="h-3 w-3" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {loadingPayments ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : recentPayments.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No payments yet. Connect your backend to see data.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {recentPayments.map((payment) => (
                  <div
                    key={payment.id}
                    className="flex items-center justify-between rounded-md border border-border bg-muted/30 px-4 py-3"
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-medium text-foreground font-mono">
                        {payment.transactionId}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        Student #{payment.studentId} - Course #{payment.courseId}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-foreground font-mono">
                        {payment.convertedAmountInInr.toLocaleString("en-IN")} INR
                      </span>
                      <StatusBadge status={payment.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Courses Overview */}
        <Card className="border-border">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold text-foreground">
                Courses Overview
              </CardTitle>
              <Link href="/courses">
                <Button variant="ghost" size="sm" className="gap-1 text-xs text-muted-foreground">
                  View all
                  <ArrowRight className="h-3 w-3" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {loadingCourses ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : recentCourses.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No courses yet. Connect your backend to see data.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {recentCourses.map((course) => (
                  <div
                    key={course.id}
                    className="flex items-center justify-between rounded-md border border-border bg-muted/30 px-4 py-3"
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-medium text-foreground">
                        {course.title}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {course.instructorName}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      {course.modules && (
                        <span className="text-xs text-muted-foreground">
                          {course.modules.length} modules
                        </span>
                      )}
                      {course.price && (
                        <span className="text-sm font-semibold text-foreground font-mono">
                          {course.price.toLocaleString("en-IN")} {course.currency ?? ""}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  return (
    <Badge
      className={`text-[10px] font-semibold border-0 ${
        status === "SUCCESS"
          ? "bg-success/15 text-success hover:bg-success/20"
          : status === "FAILED"
            ? "bg-destructive/15 text-destructive hover:bg-destructive/20"
            : "bg-warning/15 text-warning-foreground hover:bg-warning/20"
      }`}
    >
      {status}
    </Badge>
  );
}
