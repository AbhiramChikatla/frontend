"use client";

import { useState } from "react";
import { Plus, Pencil, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/page-header";
import { DataTable } from "@/components/data-table";
import { StatCard } from "@/components/stat-card";
import { mockCurrencyRates as initialRates } from "@/lib/mock-data";
import type { CurrencyRate, CreateCurrencyPayload } from "@/lib/api";
import { toast } from "sonner";

export default function CurrencyRatesPage() {
  const [rates, setRates] = useState<CurrencyRate[]>(initialRates);
  const [formOpen, setFormOpen] = useState(false);
  const [editingRate, setEditingRate] = useState<CurrencyRate | null>(null);
  const [currencyCode, setCurrencyCode] = useState("");
  const [rateToInr, setRateToInr] = useState("");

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data: CreateCurrencyPayload = {
      currencyCode: currencyCode.toUpperCase(),
      rateToInr: Number(rateToInr),
    };

    if (editingRate) {
      setRates((prev) =>
        prev.map((r) =>
          r.id === editingRate.id
            ? { ...r, currencyCode: data.currencyCode, rateToInr: data.rateToInr }
            : r
        )
      );
      toast.success("Currency rate updated successfully");
    } else {
      const newRate: CurrencyRate = {
        id: Math.max(...rates.map((r) => r.id), 0) + 1,
        ...data,
      };
      setRates((prev) => [...prev, newRate]);
      toast.success("Currency rate created successfully");
    }
    setFormOpen(false);
  };

  const columns = [
    {
      header: "ID",
      accessorKey: "id" as keyof CurrencyRate,
      className: "w-16 font-mono text-xs",
    },
    {
      header: "Currency Code",
      cell: (row: CurrencyRate) => (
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
      cell: (row: CurrencyRate) => (
        <span className="font-mono text-sm text-foreground">
          1 {row.currencyCode} = {row.rateToInr} INR
        </span>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-8">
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
          value={rates.length}
          icon={DollarSign}
        />
        <StatCard
          title="Base Currency"
          value="INR"
          icon={DollarSign}
        />
        <StatCard
          title="Highest Rate"
          value={`${Math.max(...rates.map((r) => r.rateToInr))} INR`}
          icon={DollarSign}
        />
      </div>

      <DataTable
        columns={columns}
        data={rates}
        actions={(row) => (
          <Button variant="ghost" size="sm" onClick={() => openForm(row)}>
            <Pencil className="h-4 w-4" />
            <span className="sr-only">Edit</span>
          </Button>
        )}
      />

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
              <Label htmlFor="currencyCode" className="text-foreground">Currency Code</Label>
              <Input
                id="currencyCode"
                value={currencyCode}
                onChange={(e) => setCurrencyCode(e.target.value)}
                placeholder="USD"
                required
                maxLength={3}
                className="bg-background border-border font-mono uppercase"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="rateToInr" className="text-foreground">Rate to INR</Label>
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
              <Button type="submit">
                {editingRate ? "Update" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
