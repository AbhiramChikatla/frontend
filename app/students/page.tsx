"use client";

import { useState, useCallback } from "react";
import useSWR from "swr";
import { Plus, Pencil, Trash2, Eye, GraduationCap } from "lucide-react";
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
import { StudentFormDialog } from "@/components/student-form-dialog";
import { StatCard } from "@/components/stat-card";
import {
  studentsApi,
  type Student,
  type CreateStudentPayload,
  type StudentSearchParams,
} from "@/lib/api";
import { toast } from "sonner";

const filterFields: FilterField[] = [
  { key: "id", label: "Student ID", type: "number", placeholder: "e.g. 1" },
  { key: "name", label: "Name", type: "text", placeholder: "e.g. Aarav" },
  { key: "email", label: "Email", type: "text", placeholder: "e.g. aarav@gmail.com" },
  { key: "age", label: "Age", type: "number", placeholder: "e.g. 21" },
];

const sortOptions = [
  { key: "id", label: "ID" },
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "age", label: "Age" },
];

export default function StudentsPage() {
  const [params, setParams] = useState<StudentSearchParams>({
    pageNo: 1,
    pageSize: 10,
    sortBy: "name",
    sortDir: "ASC",
  });
  const [filters, setFilters] = useState<Record<string, string>>({
    id: "",
    name: "",
    email: "",
    age: "",
  });
  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [viewStudent, setViewStudent] = useState<Student | null>(null);
  const [deleteStudent, setDeleteStudent] = useState<Student | null>(null);

  const buildSearchParams = useCallback(
    (overrides?: Partial<StudentSearchParams>): StudentSearchParams => {
      const p = { ...params, ...overrides };
      return {
        ...p,
        id: filters.id ? Number(filters.id) : undefined,
        name: filters.name || undefined,
        email: filters.email || undefined,
        age: filters.age ? Number(filters.age) : undefined,
      };
    },
    [params, filters]
  );

  const { data, error, isLoading, mutate } = useSWR(
    ["students", params, filters],
    () => studentsApi.getInPages(buildSearchParams()),
    { keepPreviousData: true }
  );

  const students = data?.content ?? [];
  const totalPages = data?.totalPages ?? 1;
  const totalElements = data?.totalElements ?? 0;

  const handleSearch = () => {
    setParams((p) => ({ ...p, pageNo: 1 }));
  };

  const handleClearFilters = () => {
    setFilters({ id: "", name: "", email: "", age: "" });
    setParams((p) => ({ ...p, pageNo: 1 }));
  };

  const handleSortChange = (sortBy: string, sortDir: "ASC" | "DESC") => {
    setParams((p) => ({ ...p, sortBy, sortDir, pageNo: 1 }));
  };

  const handleCreate = async (payload: CreateStudentPayload) => {
    try {
      await studentsApi.create(payload);
      toast.success("Student created successfully");
      mutate();
    } catch {
      toast.error("Failed to create student");
    }
  };

  const handleUpdate = async (payload: CreateStudentPayload) => {
    if (!editingStudent) return;
    try {
      await studentsApi.update(editingStudent.id, payload);
      toast.success("Student updated successfully");
      setEditingStudent(null);
      mutate();
    } catch {
      toast.error("Failed to update student");
    }
  };

  const handleDelete = async () => {
    if (!deleteStudent) return;
    try {
      await studentsApi.delete(deleteStudent.id);
      toast.success("Student deleted successfully");
      setDeleteStudent(null);
      mutate();
    } catch {
      toast.error("Failed to delete student");
    }
  };

  const columns: Column<Student>[] = [
    {
      header: "ID",
      accessorKey: "id",
      sortKey: "id",
      className: "w-16 font-mono text-xs",
    },
    {
      header: "Name",
      sortKey: "name",
      cell: (row) => (
        <div className="flex flex-col">
          <span className="font-medium text-foreground">{row.name}</span>
          <span className="text-xs text-muted-foreground">{row.email}</span>
        </div>
      ),
    },
    {
      header: "Age",
      accessorKey: "age",
      sortKey: "age",
      className: "w-20",
    },
    {
      header: "Address",
      cell: (row) => (
        <span className="text-sm text-muted-foreground">
          {row.profile?.address ?? "-"}
        </span>
      ),
    },
    {
      header: "Balance",
      cell: (row) => (
        <span className="font-mono text-sm text-foreground">
          {row.profile?.accountBalance != null
            ? row.profile.accountBalance.toLocaleString("en-IN")
            : "-"}
        </span>
      ),
      className: "text-right",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Students"
        description="Manage enrolled students and their profiles"
      >
        <Button
          onClick={() => {
            setEditingStudent(null);
            setFormOpen(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Student
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Students"
          value={totalElements}
          icon={GraduationCap}
        />
        <StatCard
          title="Current Page"
          value={`${params.pageNo} / ${totalPages}`}
          icon={GraduationCap}
        />
        <StatCard
          title="Sort By"
          value={`${sortOptions.find((s) => s.key === params.sortBy)?.label ?? params.sortBy} (${params.sortDir})`}
          icon={GraduationCap}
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
        data={students}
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
              onClick={() => setViewStudent(row)}
            >
              <Eye className="h-4 w-4" />
              <span className="sr-only">View</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setEditingStudent(row);
                setFormOpen(true);
              }}
            >
              <Pencil className="h-4 w-4" />
              <span className="sr-only">Edit</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDeleteStudent(row)}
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
          Failed to load students. Make sure the backend is running.
        </p>
      )}

      <StudentFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        student={editingStudent}
        onSubmit={editingStudent ? handleUpdate : handleCreate}
      />

      <Dialog open={!!viewStudent} onOpenChange={() => setViewStudent(null)}>
        <DialogContent className="sm:max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">
              Student Details
            </DialogTitle>
          </DialogHeader>
          {viewStudent && (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <DetailItem label="Name" value={viewStudent.name} />
                <DetailItem label="Email" value={viewStudent.email} />
                <DetailItem label="Age" value={String(viewStudent.age)} />
                <DetailItem
                  label="Mobile"
                  value={viewStudent.profile?.mobileNo ?? "-"}
                />
                <DetailItem
                  label="Address"
                  value={viewStudent.profile?.address ?? "-"}
                />
                <DetailItem
                  label="Balance"
                  value={
                    viewStudent.profile?.accountBalance != null
                      ? viewStudent.profile.accountBalance.toLocaleString(
                          "en-IN"
                        )
                      : "-"
                  }
                />
              </div>
              {viewStudent.profile?.bio && (
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Bio
                  </span>
                  <p className="text-sm text-foreground leading-relaxed">
                    {viewStudent.profile.bio}
                  </p>
                </div>
              )}
              {viewStudent.courses && viewStudent.courses.length > 0 && (
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Enrolled Courses
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {viewStudent.courses.map((c) => (
                      <Badge key={c.id} variant="secondary" className="text-xs">
                        {c.title}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={!!deleteStudent}
        onOpenChange={() => setDeleteStudent(null)}
      >
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">
              Delete Student
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold">{deleteStudent?.name}</span>? This
              action cannot be undone.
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
