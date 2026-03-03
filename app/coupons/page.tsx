"use client";

import { useState, useCallback } from "react";
import useSWR from "swr";
import { Plus, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { PageHeader } from "@/components/page-header";
import { DataTable, type Column } from "@/components/data-table";
import { SearchFilterPanel, type FilterField } from "@/components/search-filter-panel";
import { StatCard } from "@/components/stat-card";
import {
  couponsApi,
  type Coupon,
  type CreateCouponPayload,
  type CouponSearchParams,
} from "@/lib/api";
import { toast } from "sonner";

const filterFields: FilterField[] = [
  { key: "code", label: "Coupon Code", type: "text", placeholder: "e.g. WELCOME" },
  { key: "minPercentage", label: "Min Discount %", type: "number", placeholder: "e.g. 5" },
  { key: "maxPercentage", label: "Max Discount %", type: "number", placeholder: "e.g. 50" },
  {
    key: "isActive",
    label: "Active Status",
    type: "select",
    options: [
      { label: "Active", value: "true" },
      { label: "Inactive", value: "false" },
    ],
  },
  { key: "expiryDate", label: "Expiry Before", type: "datetime-local" },
];

export default function CouponsPage() {
  const [params, setParams] = useState<CouponSearchParams>({
    pageNo: 1,
    pageSize: 10,
    sortBy: "code",
    sortDir: "ASC",
  });
  const [filters, setFilters] = useState<Record<string, string>>({
    code: "",
    minPercentage: "",
    maxPercentage: "",
    isActive: "",
    expiryDate: "",
  });
  const [formOpen, setFormOpen] = useState(false);
  const [code, setCode] = useState("");
  const [discount, setDiscount] = useState("");
  const [active, setActive] = useState(true);
  const [expiryDate, setExpiryDate] = useState("");

  const buildSearchParams = useCallback(
    (overrides?: Partial<CouponSearchParams>): CouponSearchParams => {
      const p = { ...params, ...overrides };
      return {
        ...p,
        code: filters.code || undefined,
        minPercentage: filters.minPercentage ? Number(filters.minPercentage) : undefined,
        maxPercentage: filters.maxPercentage ? Number(filters.maxPercentage) : undefined,
        isActive: filters.isActive ? filters.isActive === "true" : undefined,
        expiryDate: filters.expiryDate || undefined,
      };
    },
    [params, filters]
  );

  const { data, error, isLoading, mutate } = useSWR(
    ["coupons", params, filters],
    () => couponsApi.getInPages(buildSearchParams()),
    { keepPreviousData: true }
  );

  const coupons = data?.content ?? [];
  const totalPages = data?.totalPages ?? 1;
  const totalElements = data?.totalElements ?? 0;

  const handleSearch = () => {
    setParams((p) => ({ ...p, pageNo: 1 }));
  };

  const handleClearFilters = () => {
    setFilters({ code: "", minPercentage: "", maxPercentage: "", isActive: "", expiryDate: "" });
    setParams((p) => ({ ...p, pageNo: 1 }));
  };

  const handleSortChange = (sortBy: string, sortDir: "ASC" | "DESC") => {
    setParams((p) => ({ ...p, sortBy, sortDir, pageNo: 1 }));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: CreateCouponPayload = {
      code,
      discountPercentage: Number(discount),
      active,
      expiryDate: new Date(expiryDate).toISOString(),
    };
    try {
      await couponsApi.create(payload);
      toast.success("Coupon created successfully");
      setFormOpen(false);
      setCode("");
      setDiscount("");
      setActive(true);
      setExpiryDate("");
      mutate();
    } catch {
      toast.error("Failed to create coupon");
    }
  };

  const columns: Column<Coupon>[] = [
    {
      header: "ID",
      accessorKey: "id",
      className: "w-16 font-mono text-xs",
    },
    {
      header: "Code",
      sortKey: "code",
      cell: (row) => (
        <span className="font-mono text-sm font-semibold text-foreground tracking-wide">
          {row.code}
        </span>
      ),
    },
    {
      header: "Discount",
      sortKey: "discountPercentage",
      cell: (row) => (
        <span className="font-mono text-sm text-foreground">
          {row.discountPercentage}%
        </span>
      ),
    },
    {
      header: "Status",
      sortKey: "active",
      cell: (row) => (
        <Badge
          className={`text-[10px] font-semibold border-0 ${
            row.active
              ? "bg-success/15 text-success hover:bg-success/20"
              : "bg-muted text-muted-foreground hover:bg-muted"
          }`}
        >
          {row.active ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      header: "Expiry Date",
      sortKey: "expiryDate",
      cell: (row) => (
        <span className="text-sm text-muted-foreground">
          {new Date(row.expiryDate).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })}
        </span>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Coupons"
        description="Manage discount coupons for courses"
      >
        <Button onClick={() => setFormOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Coupon
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Coupons"
          value={totalElements}
          icon={Ticket}
        />
        <StatCard
          title="Current Page"
          value={`${params.pageNo} / ${totalPages}`}
          icon={Ticket}
        />
        <StatCard
          title="Sort By"
          value={`${params.sortBy} (${params.sortDir})`}
          icon={Ticket}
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
        data={coupons}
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
      />

      {error && (
        <p className="text-sm text-destructive">
          Failed to load coupons. Make sure the backend is running.
        </p>
      )}

      {/* Create Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">Create Coupon</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <Label htmlFor="code" className="text-foreground">
                Coupon Code
              </Label>
              <Input
                id="code"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="WELCOME10"
                required
                className="bg-background border-border font-mono"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="discount" className="text-foreground">
                Discount Percentage
              </Label>
              <Input
                id="discount"
                type="number"
                min="1"
                max="100"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                placeholder="10"
                required
                className="bg-background border-border"
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="active" className="text-foreground">
                Active
              </Label>
              <Switch
                id="active"
                checked={active}
                onCheckedChange={setActive}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="expiryDate" className="text-foreground">
                Expiry Date
              </Label>
              <Input
                id="expiryDate"
                type="datetime-local"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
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
              <Button type="submit">Create</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
