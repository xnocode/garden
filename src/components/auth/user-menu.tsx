"use client";

import { useState, useRef, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import {
  LogIn,
  LogOut,
  Crown,
  ShieldCheck,
  User,
  Plus,
  FileText,
  Edit3,
  Wrench,
} from "lucide-react";
import { AuthModal } from "./auth-modal";
import { AdminQuickPost } from "@/components/admin/admin-quick-post";

export function UserMenu() {
  const { data: session, status } = useSession();
  const [modalOpen, setModalOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [quickPostOpen, setQuickPostOpen] = useState(false);
  const [maintenanceEnabled, setMaintenanceEnabled] = useState(false);
  const [maintenanceSaving, setMaintenanceSaving] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const user = session?.user;
  const role = (user as any)?.role || "member";
  const isAdmin = role === "admin";

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Sync live maintenance setting for Admin toggle
  useEffect(() => {
    if (!isAdmin) return;
    fetch("/api/settings/maintenance", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (typeof data?.enabled === "boolean") {
          setMaintenanceEnabled(data.enabled);
        }
      })
      .catch(() => {});
  }, [isAdmin]);

  const toggleMaintenance = async () => {
    if (maintenanceSaving) return;
    const next = !maintenanceEnabled;
    setMaintenanceEnabled(next);
    setMaintenanceSaving(true);
    try {
      const res = await fetch("/api/settings/maintenance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: next }),
      });
      if (res.ok) {
        window.dispatchEvent(
          new CustomEvent("garden-maintenance-changed", {
            detail: { enabled: next },
          })
        );
      } else {
        setMaintenanceEnabled(!next);
      }
    } catch {
      setMaintenanceEnabled(!next);
    } finally {
      setMaintenanceSaving(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="h-8 w-8 animate-pulse rounded-full bg-surface-2 ring-1 ring-border" />
    );
  }

  if (!user) {
    return (
      <>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-surface/80 px-3 text-xs font-medium text-foreground transition-all hover:border-garden/40 hover:text-garden"
        >
          <LogIn className="h-3.5 w-3.5" />
          <span>Sign In</span>
        </button>
        <AuthModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
      </>
    );
  }

  return (
    <>
      <div className="flex items-center gap-2">
        {/* Admin Quick Write Button in Navbar */}
        {isAdmin && (
          <button
            type="button"
            onClick={() => setQuickPostOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-garden px-2.5 sm:px-3 text-xs font-semibold text-garden-foreground shadow-sm transition-all hover:opacity-90 active:scale-[0.98]"
            title="Write a new note directly from web / mobile"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">New Note</span>
            <span className="sm:hidden">Write</span>
          </button>
        )}

        {/* Profile Menu Trigger */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 rounded-full border border-border bg-surface/60 p-0.5 pr-2.5 transition-all hover:border-garden/50"
            aria-label="User profile menu"
          >
            {user.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.image}
                alt={user.name || "Avatar"}
                className="h-7 w-7 rounded-full object-cover ring-1 ring-border"
              />
            ) : (
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-garden/15 text-[11px] font-bold text-garden">
                {user.name ? user.name.slice(0, 2).toUpperCase() : <User className="h-3.5 w-3.5" />}
              </div>
            )}

            <span className="hidden max-w-[110px] truncate text-xs font-medium text-foreground sm:inline">
              {user.name?.split(" ")[0]}
            </span>

            {isAdmin ? (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-garden/15 px-1.5 py-0.5 text-[9px] font-semibold tracking-wide text-garden">
                <Crown className="h-2.5 w-2.5" />
                <span>Admin</span>
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-surface-2 px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground">
                Member
              </span>
            )}
          </button>

          {/* Dropdown Menu */}
          {dropdownOpen && (
            <div className="absolute right-0 top-full mt-2 w-64 rounded-xl border border-border bg-surface p-2 shadow-xl backdrop-blur-md animate-in fade-in zoom-in-95 duration-150 z-50">
              <div className="border-b border-border/60 px-3 py-2">
                <p className="truncate text-xs font-semibold text-heading">
                  {user.name || "Garden Member"}
                </p>
                <p className="truncate text-[10px] text-muted-foreground">{user.email}</p>
                <div className="mt-1.5 flex items-center gap-1">
                  {isAdmin ? (
                    <span className="inline-flex items-center gap-1 rounded bg-garden/15 px-1.5 py-0.5 text-[10px] font-medium text-garden">
                      <Crown className="h-3 w-3" />
                      Garden Author
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded bg-garden/10 px-1.5 py-0.5 text-[10px] font-medium text-garden">
                      <ShieldCheck className="h-3 w-3" />
                      Verified Member
                    </span>
                  )}
                </div>
              </div>

              {/* Admin Actions */}
              {isAdmin && (
                <div className="border-b border-border/60 py-1 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setDropdownOpen(false);
                      setQuickPostOpen(true);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-surface-2 hover:text-garden"
                  >
                    <Edit3 className="h-3.5 w-3.5 text-garden" />
                    <span>Write New Note</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDropdownOpen(false);
                      setQuickPostOpen(true);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-surface-2 hover:text-garden"
                  >
                    <FileText className="h-3.5 w-3.5 text-sky-400" />
                    <span>My Saved Drafts</span>
                  </button>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={maintenanceEnabled}
                    disabled={maintenanceSaving}
                    onClick={toggleMaintenance}
                    className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-surface-2 disabled:opacity-60"
                    title="Toggle homepage maintenance notice"
                  >
                    <span className="flex items-center gap-2">
                      <Wrench className="h-3.5 w-3.5 text-amber-400" />
                      <span>Maintenance Notice</span>
                    </span>
                    <span
                      className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full border transition-colors ${
                        maintenanceEnabled
                          ? "border-garden/60 bg-garden"
                          : "border-border bg-surface-2"
                      }`}
                    >
                      <span
                        className={`inline-block h-3 w-3 rounded-full bg-white shadow-xs transition-transform ${
                          maintenanceEnabled ? "translate-x-3.5" : "translate-x-0.5"
                        }`}
                      />
                    </span>
                  </button>
                </div>
              )}

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <AuthModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
      {isAdmin && (
        <AdminQuickPost isOpen={quickPostOpen} onClose={() => setQuickPostOpen(false)} />
      )}
    </>
  );
}
