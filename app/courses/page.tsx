"use client";

import { useState, useCallback } from "react";
import useSWR from "swr";
import { Plus, Pencil, Trash2, Eye, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { PageHeader } from "@/components/page-header";
import { DataTable, type Column } from "@/components/data-table";
import { SearchFilterPanel, type FilterField } from "@/components/search-filter-panel";
import { CourseFormDialog } from "@/components/course-form-dialog";
import { StatCard } from "@/components/stat-card";
import {
  coursesApi,
  type Course,
  type CreateCoursePayload,
  type CourseSearchParams,
} from "@/lib/api";
import { toast } from "sonner";

const filterFields: FilterField[] = [
  { key: "title", label: "Title", type: "text", placeholder: "e.g. Spring Boot" },
  { key: "instructorName", label: "Instructor Name", type: "text", placeholder: "e.g. Rahul" },
];

export default function CoursesPage() {
  const [params, setParams] = useState<CourseSearchParams>({
    pageNo: 1,
    pageSize: 10,
    sortBy: "id",
    sortDir: "ASC",
  });
  const [filters, setFilters] = useState<Record<string, string>>({
    title: "",
    instructorName: "",
  });
  const [formOpen, setFormOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [viewCourse, setViewCourse] = useState<Course | null>(null);
  const [deleteCourse, setDeleteCourse] = useState<Course | null>(null);

  const buildSearchParams = useCallback(
    (overrides?: Partial<CourseSearchParams>): CourseSearchParams => {
      const p = { ...params, ...overrides };
      return {
        ...p,
        title: filters.title || undefined,
        instructorName: filters.instructorName || undefined,
      };
    },
    [params, filters]
  );

  const { data, error, isLoading, mutate } = useSWR(
    ["courses", params, filters],
    () => coursesApi.getInPages(buildSearchParams()),
    { keepPreviousData: true }
  );

  const courses = data?.content ?? [];
  const totalPages = data?.totalPages ?? 1;
  const totalElements = data?.totalElements ?? 0;

  const handleSearch = () => {
    setParams((p) => ({ ...p, pageNo: 1 }));
  };

  const handleClearFilters = () => {
    setFilters({ title: "", instructorName: "" });
    setParams((p) => ({ ...p, pageNo: 1 }));
  };

  const handleSortChange = (sortBy: string, sortDir: "ASC" | "DESC") => {
    setParams((p) => ({ ...p, sortBy, sortDir, pageNo: 1 }));
  };

  const handleCreate = async (payload: CreateCoursePayload) => {
    try {
      await coursesApi.create(payload);
      toast.success("Course created successfully");
      mutate();
    } catch {
      toast.error("Failed to create course");
    }
  };

  const handleUpdate = async (payload: CreateCoursePayload) => {
    if (!editingCourse) return;
    try {
      await coursesApi.update(editingCourse.id, payload);
      toast.success("Course updated successfully");
      setEditingCourse(null);
      mutate();
    } catch {
      toast.error("Failed to update course");
    }
  };

  const handleDelete = async () => {
    if (!deleteCourse) return;
    try {
      await coursesApi.delete(deleteCourse.id);
      toast.success("Course deleted successfully");
      setDeleteCourse(null);
      mutate();
    } catch {
      toast.error("Failed to delete course");
    }
  };

  const columns: Column<Course>[] = [
    {
      header: "ID",
      accessorKey: "id",
      sortKey: "id",
      className: "w-16 font-mono text-xs",
    },
    {
      header: "Title",
      sortKey: "title",
      cell: (row) => (
        <div className="flex flex-col">
          <span className="font-medium text-foreground">{row.title}</span>
          <span className="text-xs text-muted-foreground line-clamp-1">
            {row.description}
          </span>
        </div>
      ),
    },
    {
      header: "Instructor",
      sortKey: "instructorName",
      accessorKey: "instructorName",
    },
    {
      header: "Modules",
      cell: (row) => (
        <Badge variant="secondary" className="text-xs">
          {row.modules?.length ?? 0} modules
        </Badge>
      ),
    },
    {
      header: "Price",
      cell: (row) => (
        <span className="font-mono text-sm text-foreground">
          {row.price
            ? `${row.price.toLocaleString("en-IN")} ${row.currency ?? ""}`
            : "-"}
        </span>
      ),
      className: "text-right",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Courses"
        description="Manage courses and their content"
      >
        <Button
          onClick={() => {
            setEditingCourse(null);
            setFormOpen(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Course
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Courses"
          value={totalElements}
          icon={BookOpen}
        />
        <StatCard
          title="Current Page"
          value={`${params.pageNo} / ${totalPages}`}
          icon={BookOpen}
        />
        <StatCard
          title="Sort By"
          value={`${params.sortBy} (${params.sortDir})`}
          icon={BookOpen}
        />
      </div>

      <SearchFilterPanel
        fields={filterFields}
        values={filters}
        onChange={setFilters}
        onSearch={handleSearch}
        onClear={handleClearFilters}
      />

      <DataTable
        columns={columns}
        data={courses}
        page={params.pageNo ?? 1}
        totalPages={totalPages}
        totalElements={totalElements}
        pageSize={params.pageSize ?? 10}
        onPageChange={(p) => setParams((prev) => ({ ...prev, pageNo: p }))}
        onPageSizeChange={(s) =>
          setParams((prev) => ({ ...prev, pageSize: s, pageNo: 1 }))
        }
        sortBy={params.sortBy}
        sortDir={params.sortDir}
        onSortChange={handleSortChange}
        loading={isLoading}
        actions={(row) => (
          <div className="flex items-center justify-end gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setViewCourse(row)}
            >
              <Eye className="h-4 w-4" />
              <span className="sr-only">View</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setEditingCourse(row);
                setFormOpen(true);
              }}
            >
              <Pencil className="h-4 w-4" />
              <span className="sr-only">Edit</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDeleteCourse(row)}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
              <span className="sr-only">Delete</span>
            </Button>
          </div>
        )}
      />

      {error && (
        <p className="text-sm text-destructive">
          Failed to load courses. Make sure the backend is running.
        </p>
      )}

      <CourseFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        course={editingCourse}
        onSubmit={editingCourse ? handleUpdate : handleCreate}
      />

      <Dialog open={!!viewCourse} onOpenChange={() => setViewCourse(null)}>
        <DialogContent className="sm:max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">
              Course Details
            </DialogTitle>
          </DialogHeader>
          {viewCourse && (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <DetailItem label="Title" value={viewCourse.title} />
                <DetailItem
                  label="Instructor"
                  value={viewCourse.instructorName}
                />
                <DetailItem
                  label="Price"
                  value={
                    viewCourse.price
                      ? `${viewCourse.price.toLocaleString("en-IN")} ${viewCourse.currency ?? ""}`
                      : "Free"
                  }
                />
                <DetailItem
                  label="Modules"
                  value={String(viewCourse.modules?.length ?? 0)}
                />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Description
                </span>
                <p className="text-sm text-foreground leading-relaxed">
                  {viewCourse.description}
                </p>
              </div>
              {viewCourse.modules && viewCourse.modules.length > 0 && (
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Course Modules
                  </span>
                  <div className="flex flex-col gap-2">
                    {viewCourse.modules.map((m) => (
                      <div
                        key={m.id}
                        className="flex items-center justify-between rounded-md bg-muted/50 px-3 py-2"
                      >
                        <span className="text-sm text-foreground">
                          {m.moduleName}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {m.duration} hrs
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={!!deleteCourse}
        onOpenChange={() => setDeleteCourse(null)}
      >
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">
              Delete Course
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold">{deleteCourse?.title}</span>?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-border">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <span className="text-sm text-foreground">{value}</span>
    </div>
  );
}
