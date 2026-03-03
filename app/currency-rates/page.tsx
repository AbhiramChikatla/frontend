"use client";

import { useState, useCallback } from "react";
import useSWR from "swr";
import { Plus, Pencil, Trash2, DollarSign } from "lucide-react";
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
  currencyApi,
  type CurrencyRate,
  type CreateCurrencyPayload,
  type CurrencySearchParams,
} from "@/lib/api";
import { toast } from "sonner";

const filterFields: FilterField[] = [
  {
    key: "search",
    label: "Search",
    type: "text",
    placeholder: "Search by currency code...",
  },
];

export default function CurrencyRatesPage() {
  const [params, setParams] = useState<CurrencySearchParams>({
    pageNo: 1,
    pageSize: 10,
    sortBy: "id",
    sortDir: "ASC",
  });
  const [filters, setFilters] = useState<Record<string, string>>({
    search: "",
  });
  const [formOpen, setFormOpen] = useState(false);
  const [editingRate, setEditingRate] = useState<CurrencyRate | null>(null);
  const [currencyCode, setCurrencyCode] = useState("");
  const [rateToInr, setRateToInr] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<CurrencyRate | null>(null);

  const buildSearchParams = useCallback(
    (overrides?: Partial<CurrencySearchParams>): CurrencySearchParams => {
      const p = { ...params, ...overrides };
      return {
        ...p,
        search: filters.search || undefined,
      };
    },
    [params, filters]
  );

  const { data, error, isLoading, mutate } = useSWR(
    ["currency-rates", params, filters],
    () => currencyApi.getInPages(buildSearchParams()),
    { keepPreviousData: true }
  );

  const rates = data?.content ?? [];
  const totalPages = data?.totalPages ?? 1;
  const totalElements = data?.totalElements ?? 0;

  const handleSearch = () => {
    setParams((p) => ({ ...p, pageNo: 1 }));
  };

  const handleClearFilters = () => {
    setFilters({ search: "" });
    setParams((p) => ({ ...p, pageNo: 1 }));
  };

  const handleSortChange = (sortBy: string, sortDir: "ASC" | "DESC") => {
    setParams((p) => ({ ...p, sortBy, sortDir, pageNo: 1 }));
  };

  const openForm = (rate?: CurrencyRate) => {
    if (rate) {
      setEditingRate(rate);
      setCurrencyCode(rate.currencyCode);
      setRateToInr(String(rate.rateToInr));
    } else {
      setEditingRate(null);
      setCurrencyCode("");
      setRateToInr("");
    }
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: CreateCurrencyPayload = {
      currencyCode: currencyCode.toUpperCase(),
      rateToInr: Number(rateToInr),
    };

    try {
      if (editingRate) {
        await currencyApi.update(payload);
        toast.success("Currency rate updated successfully");
      } else {
        await currencyApi.create(payload);
        toast.success("Currency rate created successfully");
      }
      setFormOpen(false);
      setCurrencyCode("");
      setRateToInr("");
      setEditingRate(null);
      mutate();
    } catch {
      toast.error(
        editingRate
          ? "Failed to update currency rate"
          : "Failed to create currency rate"
      );
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await currencyApi.delete(deleteTarget.currencyCode);
      toast.success(`Deleted ${deleteTarget.currencyCode}`);
      setDeleteTarget(null);
      mutate();
    } catch {
      toast.error("Failed to delete currency rate");
    }
  };

  const highestRate =
    rates.length > 0 ? Math.max(...rates.map((r) => r.rateToInr)) : 0;

  const columns: Column<CurrencyRate>[] = [
    {
      header: "ID",
      accessorKey: "id",
      className: "w-16 font-mono text-xs",
    },
    {
      header: "Currency Code",
      sortKey: "currencyCode",
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10">
            <span className="text-xs font-bold text-primary">
              {row.currencyCode.slice(0, 2)}
            </span>
          </div>
          <span className="font-mono text-sm font-semibold text-foreground">
            {row.currencyCode}
          </span>
        </div>
      ),
    },
    {
      header: "Rate to INR",
      sortKey: "rateToInr",
      cell: (row) => (
        <span className="font-mono text-sm text-foreground">
          {"1"} {row.currencyCode} = {row.rateToInr} INR
        </span>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Currency Rates"
        description="Manage currency exchange rates to INR"
      >
        <Button onClick={() => openForm()}>
          <Plus className="mr-2 h-4 w-4" />
          Add Currency
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Currencies"
          value={totalElements}
          icon={DollarSign}
        />
        <StatCard title="Base Currency" value="INR" icon={DollarSign} />
        <StatCard
          title="Highest Rate"
          value={highestRate > 0 ? `${highestRate} INR` : "-"}
          icon={DollarSign}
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
        data={rates}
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
              onClick={() => setDeleteTarget(row)}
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
          Failed to load currency rates. Make sure the backend is running.
        </p>
      )}

      {/* Create / Edit Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">
              {editingRate ? "Edit Currency Rate" : "Add Currency Rate"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <Label htmlFor="currencyCode" className="text-foreground">
                Currency Code
              </Label>
              <Input
                id="currencyCode"
                value={currencyCode}
                onChange={(e) => setCurrencyCode(e.target.value)}
                placeholder="USD"
                required
                maxLength={3}
                disabled={!!editingRate}
                className="bg-background border-border font-mono uppercase"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="rateToInr" className="text-foreground">
                Rate to INR
              </Label>
              <Input
                id="rateToInr"
                type="number"
                step="0.01"
                value={rateToInr}
                onChange={(e) => setRateToInr(e.target.value)}
                placeholder="84.00"
                required
                className="bg-background border-border"
              />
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
              <Button type="submit">{editingRate ? "Update" : "Create"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Currency Rate</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the rate for{" "}
              <span className="font-semibold">
                {deleteTarget?.currencyCode}
              </span>
              ? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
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
