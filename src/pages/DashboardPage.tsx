import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { adminService } from "@/services/admin/adminService";
import { Machine, RentalRequest, DashboardStats } from "@/types";
import {
  Truck,
  CheckCircle2,
  FileText,
  DollarSign,
  Users,
  ShieldAlert,
  ArrowUpRight,
  RefreshCw,
  XCircle,
  Clock,
  Sparkles,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { toast } from "sonner";

import { initialMockDB } from "@/mocks/db";

import {
  useGetDashboardStats,
  useGetMachines,
  useGetRentals,
} from "@/services/api/queries/useAdminQueries";
import {
  useUpdateMachineStatusMutation,
  useUpdateRentalStatusMutation,
} from "@/services/api/mutations/useAdminMutations";

export const DashboardPage: React.FC = () => {
  const { data: statsData, isLoading: isLoadingStats, refetch: refetchStats } = useGetDashboardStats();
  const { data: machinesData, isLoading: isLoadingMachines, refetch: refetchMachines } = useGetMachines();
  const { data: rentalsData, isLoading: isLoadingRentals, refetch: refetchRentals } = useGetRentals();

  const updateMachineMutation = useUpdateMachineStatusMutation();
  const updateRentalMutation = useUpdateRentalStatusMutation();

  const isLoading = isLoadingStats || isLoadingMachines || isLoadingRentals;

  const stats = statsData || {
    totalMachines: 48,
    pendingMachineApprovals: 5,
    activeRentals: 19,
    pendingRentalApprovals: 7,
    totalRevenue: 2840500,
    revenueChangeMonth: 18.4,
    totalAccounts: 142,
    systemStatus: "operational",
  };

  const safeMachines = Array.isArray(machinesData) && machinesData.length > 0
    ? machinesData
    : initialMockDB.machines;

  const safeRentals = Array.isArray(rentalsData) && rentalsData.length > 0
    ? rentalsData
    : initialMockDB.rentals;

  const handleApproveMachine = async (id: number | string, title?: string) => {
    try {
      await updateMachineMutation.mutateAsync({ id: String(id), status: "approved" });
      toast.success(`Machine "${title || "Unit"}" approved for marketplace listing.`);
    } catch {
      toast.error("Failed to approve machine listing.");
    }
  };

  const handleRejectMachine = async (id: number | string, title?: string) => {
    try {
      await updateMachineMutation.mutateAsync({ id: String(id), status: "rejected" });
      toast.success(`Machine "${title || "Unit"}" audit rejected.`);
    } catch {
      toast.error("Failed to reject machine listing.");
    }
  };

  const loadData = () => {
    refetchStats();
    refetchMachines();
    refetchRentals();
  };

  const handleApproveRental = async (id: string) => {
    try {
      await updateRentalMutation.mutateAsync({ id, status: "active" });
      toast.success(`Rental contract ${id} approved and marked active.`);
    } catch {
      toast.error("Failed to approve rental.");
    }
  };

  const pendingMachines = safeMachines.filter((m) => m && m.status === "pending");
  const pendingRentals = safeRentals.filter((r) => r && r.status === "pending");

  // Chart data for revenue and rental activity
  const revenueChartData = [
    { month: "May", revenue: 1450000, rentals: 12 },
    { month: "Jun", revenue: 1820000, rentals: 16 },
    { month: "Jul", revenue: 1980000, rentals: 18 },
    { month: "Aug", revenue: 2240000, rentals: 22 },
    { month: "Sep", revenue: 2510000, rentals: 25 },
    { month: "Oct", revenue: 2840500, rentals: 31 },
  ];

  if (isLoading) {
    return <LoadingSpinner message="Fetching live dashboard metrics..." />;
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <PageHeader
        title="Operations Dashboard"
        description="Real-time oversight of machinery listings, ongoing rental contracts, and platform revenue."
        badge={
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Live Marketplace
          </span>
        }
        actions={
          <button
            onClick={loadData}
            id="refresh-dashboard-btn"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border border-border bg-card hover:bg-muted text-foreground shadow-sm transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Feed</span>
          </button>
        }
      />

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Machines"
          value={stats?.totalMachines ?? 48}
          change={12.5}
          icon={Truck}
          variant="primary"
        />
        <StatCard
          title="Pending Listing Reviews"
          value={pendingMachines.length}
          change={-5.0}
          changeLabel="from last week"
          icon={Clock}
          variant="amber"
        />
        <StatCard
          title="Active Rental Contracts"
          value={safeRentals.filter((r) => r.status === "active").length}
          change={8.2}
          icon={FileText}
          variant="default"
        />
        <StatCard
          title="Platform Volume (ETB)"
          value={`${((stats?.totalRevenue ?? 2840500) / 1000000).toFixed(2)}M`}
          change={stats?.revenueChangeMonth ?? 18.4}
          icon={DollarSign}
          variant="emerald"
        />
      </div>

      {/* Analytics Chart & Quick Status Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Revenue & Rental Progression Chart */}
        <div className="lg:col-span-8 rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-foreground">
                Revenue & Rental Deployment Trends
              </h2>
              <p className="text-xs text-muted-foreground">
                Monthly gross transaction volume (ETB) and machinery contract activity
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                Revenue
              </span>
              <span className="flex items-center gap-1.5 text-amber-500">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                Rentals
              </span>
            </div>
          </div>

          <div className="h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueChartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis
                  dataKey="month"
                  stroke="currentColor"
                  className="text-xs text-muted-foreground"
                />
                <YAxis
                  stroke="currentColor"
                  className="text-xs text-muted-foreground"
                  tickFormatter={(val) => `${(val / 1000000).toFixed(1)}M`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    borderColor: "hsl(var(--border))",
                    borderRadius: "0.75rem",
                    fontSize: "0.75rem",
                  }}
                  formatter={(value: any, name: any) =>
                    name === "revenue"
                      ? [`${Number(value).toLocaleString()} ETB`, "Revenue"]
                      : [value, "Rentals"]
                  }
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#4f46e5"
                  strokeWidth={2}
                  fill="#4f46e5"
                  fillOpacity={0.08}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Distribution Card */}
        <div className="lg:col-span-4 rounded-2xl border border-border bg-card p-6 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <h2 className="text-base font-bold text-foreground">
              Category Distribution
            </h2>
            <p className="text-xs text-muted-foreground">
              Dominant machinery classes active on ZMachine
            </p>

            <div className="space-y-3 pt-2">
              {[
                { label: "Excavators & Diggers", count: 18, pct: 37, color: "bg-indigo-600" },
                { label: "Crawler Bulldozers", count: 11, pct: 23, color: "bg-amber-500" },
                { label: "Mobile Cranes & Lifts", count: 8, pct: 17, color: "bg-emerald-500" },
                { label: "Wheel Loaders", count: 6, pct: 13, color: "bg-sky-500" },
                { label: "Asphalt Pavers & Rollers", count: 5, pct: 10, color: "bg-purple-500" },
              ].map((cat, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-foreground">{cat.label}</span>
                    <span className="text-muted-foreground">
                      {cat.count} units ({cat.pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full ${cat.color} rounded-full`}
                      style={{ width: `${cat.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-muted/40 border border-border/80 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-bold text-foreground">System Engine</span>
            </div>
            <span className="text-muted-foreground font-medium">99.98% Uptime</span>
          </div>
        </div>
      </div>

      {/* Two-Column Queues: Pending Machines & Pending Rentals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Machine Approvals */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-foreground">
                Pending Equipment Registrations
              </h2>
              {pendingMachines.length > 0 && (
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400">
                  {pendingMachines.length}
                </span>
              )}
            </div>
            <Link
              to="/machines"
              className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {pendingMachines.length === 0 ? (
            <div className="py-12 text-center text-xs text-muted-foreground">
              All submitted heavy machines have been audited. No pending reviews.
            </div>
          ) : (
            <div className="space-y-3">
              {pendingMachines.slice(0, 3).map((machine) => (
                <div
                  key={machine.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-muted/40 border border-border/60 hover:border-border transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {machine.image ? (
                      <img
                        src={machine.image}
                        alt={machine.title || machine.license || "Machine"}
                        className="w-12 h-12 rounded-lg object-contain bg-card border border-border/60 p-1"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-primary/10 text-primary flex items-center justify-center border border-border/60">
                        <Truck className="w-6 h-6" />
                      </div>
                    )}
                    <div>
                      <h3 className="text-xs font-bold text-foreground truncate max-w-xs">
                        {machine.title || machine.license || `Machine #${machine.id}`}
                      </h3>
                      <p className="text-[11px] text-muted-foreground">
                        {machine.ownerName || machine.owner?.businessName || "Owner"}
                        {machine.dailyRate ? ` • ${machine.dailyRate.toLocaleString()} ETB/day` : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button
                      onClick={() => handleApproveMachine(machine.id, machine.title)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      onClick={() => handleRejectMachine(machine.id, machine.title)}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-600 hover:bg-rose-500/10 transition-colors"
                      title="Reject listing"
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending Rental Contracts */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-foreground">
                Pending Rental Approvals
              </h2>
              {pendingRentals.length > 0 && (
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400">
                  {pendingRentals.length}
                </span>
              )}
            </div>
            <Link
              to="/rentals"
              className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {pendingRentals.length === 0 ? (
            <div className="py-12 text-center text-xs text-muted-foreground">
              No pending rental approval requests.
            </div>
          ) : (
            <div className="space-y-3">
              {pendingRentals.slice(0, 3).map((rental) => (
                <div
                  key={rental.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-muted/40 border border-border/60 hover:border-border transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-primary">
                        {rental.id}
                      </span>
                      <StatusBadge status={rental.status} size="sm" />
                    </div>
                    <h3 className="text-xs font-bold text-foreground truncate max-w-xs">
                      {rental.machineTitle}
                    </h3>
                    <p className="text-[11px] text-muted-foreground">
                      Renter: {rental.renterName} • {rental.totalAmount.toLocaleString()} ETB ({rental.totalDays}d)
                    </p>
                  </div>

                  <button
                    onClick={() => handleApproveRental(rental.id)}
                    className="self-end sm:self-center inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-primary hover:bg-primary/90 text-white shadow-sm transition-colors"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Authorize</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
