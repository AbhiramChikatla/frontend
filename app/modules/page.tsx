"use client";

import { useState, useCallback } from "react";
import useSWR from "swr";
import { Plus, Pencil, Trash2, Puzzle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/page-header";
import { DataTable, type Column } from "@/components/data-table";
import { SearchFilterPanel, type FilterField } from "@/components/search-filter-panel";
import { StatCard } from "@/components/stat-card";
import {
  modulesApi,
  type Module,
  type CreateModulePayload,
  type ModuleSearchParams,
} from "@/lib/api";
import { toast } from "sonner";

const filterFields: FilterField[] = [
  { key: "moduleName", label: "Module Name", type: "text", placeholder: "e.g. python" },
  { key: "minDuration", label: "Min Duration (hrs)", type: "number", placeholder: "e.g. 10" },
  { key: "maxDuration", label: "Max Duration (hrs)", type: "number", placeholder: "e.g. 1000" },
];

export default function ModulesPage() {
  const [params, setParams] = useState<ModuleSearchParams>({
    pageNo: 1,
    pageSize: 10,
    sortBy: "id",
    sortDir: "ASC",
  });
  const [filters, setFilters] = useState<Record<string, string>>({
    moduleName: "",
    minDuration: "",
    maxDuration: "",
  });
  const [formOpen, setFormOpen] = useState(false);
  const [editingModule, setEditingModule] = useState<Module | null>(null);
  const [deleteModule, setDeleteModule] = useState<Module | null>(null);

  // Form state
  const [moduleName, setModuleName] = useState("");
  const [duration, setDuration] = useState("");
  const [courseId, setCourseId] = useState("");

  const buildSearchParams = useCallback(
    (overrides?: Partial<ModuleSearchParams>): ModuleSearchParams => {
      const p = { ...params, ...overrides };
      return {
        ...p,
        moduleName: filters.moduleName || undefined,
        minDuration: filters.minDuration ? Number(filters.minDuration) : undefined,
        maxDuration: filters.maxDuration ? Number(filters.maxDuration) : undefined,
      };
    },
    [params, filters]
  );

  const { data, error, isLoading, mutate } = useSWR(
    ["modules", params, filters],
    () => modulesApi.getInPages(buildSearchParams()),
    { keepPreviousData: true }
  );

  const modules = data?.content ?? [];
  const totalPages = data?.totalPages ?? 1;
  const totalElements = data?.totalElements ?? 0;

  const handleSearch = () => {
    setParams((p) => ({ ...p, pageNo: 1 }));
  };

  const handleClearFilters = () => {
    setFilters({ moduleName: "", minDuration: "", maxDuration: "" });
    setParams((p) => ({ ...p, pageNo: 1 }));
  };

  const handleSortChange = (sortBy: string, sortDir: "ASC" | "DESC") => {
    setParams((p) => ({ ...p, sortBy, sortDir, pageNo: 1 }));
  };

  const openForm = (mod?: Module) => {
    if (mod) {
      setEditingModule(mod);
      setModuleName(mod.moduleName);
      setDuration(String(mod.duration));
      setCourseId(String(mod.courseId ?? ""));
    } else {
      setEditingModule(null);
      setModuleName("");
      setDuration("");
      setCourseId("");
    }
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: CreateModulePayload = {
      moduleName,
      duration: Number(duration),
      courseId: Number(courseId),
    };

    try {
      if (editingModule) {
        await modulesApi.update(editingModule.id, payload);
        toast.success("Module updated successfully");
      } else {
        await modulesApi.create(payload);
        toast.success("Module created successfully");
      }
      setFormOpen(false);
      mutate();
    } catch {
      toast.error(editingModule ? "Failed to update module" : "Failed to create module");
    }
  };

  const handleDelete = async () => {
    if (!deleteModule) return;
    try {
      await modulesApi.delete(deleteModule.id);
      toast.success("Module deleted successfully");
      setDeleteModule(null);
      mutate();
    } catch {
      toast.error("Failed to delete module");
    }
  };

  const columns: Column<Module>[] = [
    {
      header: "ID",
      accessorKey: "id",
      sortKey: "id",
      className: "w-16 font-mono text-xs",
    },
    {
      header: "Module Name",
      sortKey: "moduleName",
      cell: (row) => (
        <span className="font-medium text-foreground">{row.moduleName}</span>
      ),
    },
    {
      header: "Course ID",
      cell: (row) => (
        <span className="font-mono text-sm text-muted-foreground">
          {row.courseId ?? "-"}
        </span>
      ),
      className: "w-24",
    },
    {
      header: "Duration",
      sortKey: "duration",
      cell: (row) => (
        <span className="font-mono text-sm text-foreground">
          {row.duration} hrs
        </span>
      ),
      className: "text-right",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Modules"
        description="Manage course modules and their content"
      >
        <Button onClick={() => openForm()}>
          <Plus className="mr-2 h-4 w-4" />
          Add Module
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Modules"
          value={totalElements}
          icon={Puzzle}
        />
        <StatCard
          title="Current Page"
          value={`${params.pageNo} / ${totalPages}`}
          icon={Puzzle}
        />
        <StatCard
          title="Sort By"
          value={`${params.sortBy} (${params.sortDir})`}
          icon={Puzzle}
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
        data={modules}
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
            <Button variant="ghost" size="sm" onClick={() => openForm(row)}>
              <Pencil className="h-4 w-4" />
              <span className="sr-only">Edit</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDeleteModule(row)}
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
          Failed to load modules. Make sure the backend is running.
        </p>
      )}

      {/* Create / Edit Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">
              {editingModule ? "Edit Module" : "Add New Module"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <Label htmlFor="moduleName" className="text-foreground">
                Module Name
              </Label>
              <Input
                id="moduleName"
                value={moduleName}
                onChange={(e) => setModuleName(e.target.value)}
                placeholder="Module name"
                required
                className="bg-background border-border"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="duration" className="text-foreground">
                  Duration (hrs)
                </Label>
                <Input
                  id="duration"
                  type="number"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="60"
                  required
                  className="bg-background border-border"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="courseId" className="text-foreground">
                  Course ID
                </Label>
                <Input
                  id="courseId"
                  type="number"
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  placeholder="1"
                  required
                  className="bg-background border-border"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormOpen(false)}
                className="border-border"
              >
                Cancel
              </Button>
              <Button type="submit">
                {editingModule ? "Update" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deleteModule}
        onOpenChange={() => setDeleteModule(null)}
      >
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">
              Delete Module
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold">{deleteModule?.moduleName}</span>?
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
