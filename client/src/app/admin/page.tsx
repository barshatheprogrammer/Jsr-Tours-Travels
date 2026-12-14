"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  CalendarCheck,
  Car,
  Compass,
  CreditCard,
  Download,
  FileText,
  Globe,
  Image as ImageIcon,
  Inbox,
  KeyRound,
  LogOut,
  Mail,
  MessageSquare,
  Package,
  PhoneCall,
  Plus,
  Search,
  Settings,
  Shield,
  Star,
  Tag,
  Trash2,
  Users,
} from "lucide-react";
import { JsrLogo } from "@/components/brand/jsr-logo";
import { Button } from "@/components/ui/button";
import { BOOKING_STATUSES } from "@/lib/business-config";
import type {
  AuditLogEntry,
  BlogPost,
  BookingRecord,
  CallbackRequestRecord,
  ChatbotKBEntry,
  CouponRecord,
  Destination,
  EnquiryRecord,
  GalleryItem,
  NewsletterSubscriber,
  NotificationLog,
  PaymentRecord,
  ReviewRecord,
  TourPackage,
  VehicleCategory,
  WebsiteSettings,
} from "@/types/travel";

interface AdminPayload {
  overview: {
    totalEnquiries: number;
    newEnquiries: number;
    totalBookings: number;
    confirmedBookings: number;
    pendingBookings: number;
    totalCustomers: number;
    verifiedRevenueInr: number;
    newsletterSubscribers: number;
    callbackRequests: number;
  };
  destinations: Destination[];
  packages: TourPackage[];
  vehicles: VehicleCategory[];
  enquiries: EnquiryRecord[];
  bookings: BookingRecord[];
  coupons: CouponRecord[];
  reviews: ReviewRecord[];
  callbacks: CallbackRequestRecord[];
  subscribers: NewsletterSubscriber[];
  blogPosts: BlogPost[];
  gallery: GalleryItem[];
  payments: PaymentRecord[];
  notifications: NotificationLog[];
  auditLogs: AuditLogEntry[];
  chatbotKB: ChatbotKBEntry[];
  settings: WebsiteSettings;
}

type AdminTab =
  | "overview"
  | "enquiries"
  | "bookings"
  | "packages"
  | "destinations"
  | "customers"
  | "vehicles"
  | "coupons"
  | "payments"
  | "callbacks"
  | "reviews"
  | "blog"
  | "gallery"
  | "newsletter"
  | "chatbot"
  | "notifications"
  | "settings"
  | "audit";

export default function AdminDashboardPage() {
  const [authLoading, setAuthLoading] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [user, setUser] = useState<{ email: string; fullName: string; role: string } | null>(null);

  // Login / Setup form
  const [email, setEmail] = useState("admin@jsrtoursandtravels.com");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("JSR Super Admin");
  const [authError, setAuthError] = useState<string | null>(null);

  const [tab, setTab] = useState<AdminTab>("overview");
  const [data, setData] = useState<AdminPayload | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  // Quick creation forms
  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponTitle, setNewCouponTitle] = useState("");
  const [newCouponVal, setNewCouponVal] = useState("5");
  const [newBlogTitle, setNewBlogTitle] = useState("");
  const [newBlogCategory, setNewBlogCategory] = useState("Destination Guides");
  const [newBlogContent, setNewBlogContent] = useState("");
  const [newKbTopic, setNewKbTopic] = useState("");
  const [newKbKeywords, setNewKbKeywords] = useState("");
  const [newKbAnswer, setNewKbAnswer] = useState("");

  // Password change
  const [curPwd, setCurPwd] = useState("");
  const [nextPwd, setNextPwd] = useState("");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const fetchAdminData = useCallback(async () => {
    const res = await fetch("/api/admin/data");
    if (res.ok) {
      const json = (await res.json()) as AdminPayload;
      setData(json);
    }
  }, []);

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((r) => r.json())
      .then((d) => {
        setNeedsSetup(Boolean(d.needsSetup));
        setAuthenticated(Boolean(d.authenticated));
        setUser(d.user || null);
        if (d.authenticated) fetchAdminData();
      })
      .finally(() => setAuthLoading(false));
  }, [fetchAdminData]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: needsSetup ? "setup" : "login",
        email,
        password,
        fullName,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setAuthError(json.error || "Authentication failed.");
      return;
    }
    setNeedsSetup(false);
    setAuthenticated(true);
    setUser(json.user);
    setPassword("");
    fetchAdminData();
  };

  const logout = async () => {
    await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setAuthenticated(false);
    setUser(null);
    setData(null);
  };

  const patchEntity = async (entity: string, id: string | undefined, payload: Record<string, unknown>) => {
    const res = await fetch("/api/admin/data", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity, id, data: payload }),
    });
    if (res.ok) {
      showToast("Saved changes successfully.");
      fetchAdminData();
    }
  };

  const deleteEntity = async (entity: string, id: string, label: string) => {
    if (!window.confirm(`Confirm permanent deletion of ${label}?`)) return;
    const res = await fetch(
      `/api/admin/data?entity=${encodeURIComponent(entity)}&id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      showToast(`Deleted ${label}.`);
      fetchAdminData();
    }
  };

  if (authLoading) {
    return <div className="p-16 text-center text-sm">Loading JSR Admin Portal...</div>;
  }

  if (!authenticated) {
    return (
      <div className="min-h-[78vh] flex items-center justify-center px-4 py-12 bg-slate-100 dark:bg-slate-950">
        <div className="max-w-md w-full rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 shadow-xl space-y-6">
          <div className="flex flex-col items-center text-center space-y-2">
            <JsrLogo />
            <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold pt-2">
              {needsSetup ? "Initial Super Admin Setup" : "Administrator Sign In"}
            </h1>
            <p className="text-xs text-slate-500">
              {needsSetup
                ? "Create your first secure administrator credentials for JSR Tours and Travels."
                : "Sign in to manage bookings, enquiries, packages, offers, and website content."}
            </p>
          </div>

          {authError && (
            <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 p-3 text-xs text-red-700 dark:text-red-300">
              {authError}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {needsSetup && (
              <div>
                <label className="block text-xs font-semibold mb-1">Full Name</label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold mb-1">Admin Email</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Password {needsSetup && "(Min 8 characters)"}
              </label>
              <input
                required
                type="password"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm"
              />
            </div>
            <Button type="submit" variant="emerald" size="lg" className="w-full font-bold">
              {needsSetup ? "Create Super Admin & Enter Dashboard" : "Sign In"}
            </Button>
          </form>
        </div>
      </div>
    );
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "overview", label: "Dashboard Overview", icon: BarChart3 },
    { id: "enquiries", label: "Enquiries", icon: Inbox },
    { id: "bookings", label: "Bookings", icon: CalendarCheck },
    { id: "packages", label: "Tour Packages", icon: Package },
    { id: "destinations", label: "Destinations", icon: Compass },
    { id: "customers", label: "Customers", icon: Users },
    { id: "vehicles", label: "Car Rental", icon: Car },
    { id: "coupons", label: "Coupons & Offers", icon: Tag },
    { id: "payments", label: "Payments", icon: CreditCard },
    { id: "callbacks", label: "Callbacks", icon: PhoneCall },
    { id: "reviews", label: "Reviews Moderation", icon: Star },
    { id: "blog", label: "Blog Articles", icon: BookOpen },
    { id: "gallery", label: "Gallery", icon: ImageIcon },
    { id: "newsletter", label: "Newsletter", icon: Mail },
    { id: "chatbot", label: "Chatbot KB", icon: MessageSquare },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "settings", label: "Content, SEO & i18n", icon: Settings },
    { id: "audit", label: "Audit Logs & Security", icon: Shield },
  ];

  const q = searchTerm.trim().toLowerCase();

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-[#0F172A] text-slate-200 p-4 flex flex-col justify-between shrink-0">
        <div className="space-y-4">
          <div className="pb-3 border-b border-slate-800">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Admin Portal
            </p>
            <p className="text-sm font-bold text-white truncate">{user?.fullName}</p>
            <p className="text-[11px] text-slate-400 truncate">
              {user?.email} ({user?.role})
            </p>
          </div>

          <nav className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-left transition-colors cursor-pointer ${
                    tab === item.id
                      ? "bg-emerald-600 text-white font-semibold"
                      : "text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={logout}
          className="mt-6 w-full bg-slate-800 border-slate-700 text-white hover:bg-slate-700"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </Button>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6 overflow-x-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h1 className="font-[family-name:var(--font-poppins)] text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            {navItems.find((n) => n.id === tab)?.label}
          </h1>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-auto">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter records..."
                className="w-full sm:w-52 pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
            </div>
            <a href="/api/admin/data?export=enquiries">
              <Button variant="outline" size="sm">
                <Download className="w-3.5 h-3.5" />
                Enquiries CSV
              </Button>
            </a>
            <a href="/api/admin/data?export=bookings">
              <Button variant="outline" size="sm">
                <FileText className="w-3.5 h-3.5" />
                Bookings CSV
              </Button>
            </a>
          </div>
        </div>

        {toast && (
          <div className="rounded-xl bg-emerald-600 text-white px-4 py-2.5 text-xs font-semibold shadow-md">
            {toast}
          </div>
        )}

        {!data ? (
          <p className="text-sm text-slate-500">Loading dashboard metrics...</p>
        ) : (
          <>
            {tab === "overview" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: "Total Enquiries", val: data.overview.totalEnquiries },
                    { label: "New Enquiries", val: data.overview.newEnquiries },
                    { label: "Confirmed Bookings", val: data.overview.confirmedBookings },
                    { label: "Pending Bookings", val: data.overview.pendingBookings },
                    { label: "Unique Customers", val: data.overview.totalCustomers },
                    {
                      label: "Verified Revenue (INR)",
                      val: `₹${data.overview.verifiedRevenueInr.toLocaleString("en-IN")}`,
                    },
                    { label: "Newsletter Subscribers", val: data.overview.newsletterSubscribers },
                    { label: "Pending Callbacks", val: data.overview.callbackRequests },
                  ].map((kpi) => (
                    <div
                      key={kpi.label}
                      className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xs"
                    >
                      <p className="text-xs text-slate-500 font-semibold">{kpi.label}</p>
                      <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                        {kpi.val}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
                  <h2 className="font-bold text-sm mb-3 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-600" />
                    Recent Enquiries &amp; Bookings Activity
                  </h2>
                  {data.enquiries.length === 0 && data.bookings.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No customer enquiries or bookings recorded yet. Submissions from website forms appear here immediately.
                    </p>
                  ) : (
                    <div className="space-y-2 text-xs">
                      {data.enquiries.slice(0, 5).map((e) => (
                        <div key={e.id} className="flex justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800">
                          <span>
                            <strong>{e.referenceCode}</strong> — {e.fullName} ({e.destination})
                          </span>
                          <span className="font-semibold text-emerald-600">{e.status}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === "enquiries" && (
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="p-3">Reference</th>
                      <th className="p-3">Customer</th>
                      <th className="p-3">Destination</th>
                      <th className="p-3">Date / Pax</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {data.enquiries
                      .filter(
                        (e) =>
                          !q ||
                          e.fullName.toLowerCase().includes(q) ||
                          e.destination.toLowerCase().includes(q) ||
                          e.referenceCode.toLowerCase().includes(q)
                      )
                      .map((e) => (
                        <tr key={e.id}>
                          <td className="p-3 font-mono font-semibold">{e.referenceCode}</td>
                          <td className="p-3">
                            <p className="font-semibold">{e.fullName}</p>
                            <p className="text-slate-500">{e.mobile}</p>
                          </td>
                          <td className="p-3">{e.destination}</td>
                          <td className="p-3">
                            {e.travelDate || "Flexible"} • {e.travellersCount} pax
                          </td>
                          <td className="p-3">
                            <select
                              value={e.status}
                              onChange={(ev) =>
                                patchEntity("enquiry", e.id, { status: ev.target.value })
                              }
                              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1"
                            >
                              {BOOKING_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === "bookings" && (
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="p-3">Ref</th>
                      <th className="p-3">Customer</th>
                      <th className="p-3">Package / Destination</th>
                      <th className="p-3">Stage</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {data.bookings.map((b) => (
                      <tr key={b.id}>
                        <td className="p-3 font-mono font-semibold">{b.referenceCode}</td>
                        <td className="p-3">
                          <p className="font-semibold">{b.fullName}</p>
                          <p className="text-slate-500">{b.mobile}</p>
                        </td>
                        <td className="p-3">
                          {b.packageTitle || b.destination} ({b.travelDate})
                        </td>
                        <td className="p-3">
                          <select
                            value={b.bookingStage}
                            onChange={(ev) =>
                              patchEntity("booking", b.id, { bookingStage: ev.target.value })
                            }
                            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1"
                          >
                            <option value="enquiry">Enquiry</option>
                            <option value="provisional_reservation">Provisional Reservation</option>
                            <option value="confirmed_booking">Confirmed Booking</option>
                          </select>
                        </td>
                        <td className="p-3">
                          <select
                            value={b.status}
                            onChange={(ev) =>
                              patchEntity("booking", b.id, { status: ev.target.value })
                            }
                            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1"
                          >
                            {BOOKING_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === "packages" && (
              <div className="space-y-3">
                {data.packages.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-sm">{p.title}</p>
                      <p className="text-slate-500">
                        {p.durationLabel} • {p.destinationLocation} •{" "}
                        {p.startingPriceInr ? `₹${p.startingPriceInr}` : "Quote Only"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          patchEntity("package", p.id, { isPublished: !p.isPublished })
                        }
                      >
                        {p.isPublished ? "Unpublish" : "Publish"}
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => deleteEntity("package", p.id, p.title)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === "destinations" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {data.destinations.map((d) => (
                  <div
                    key={d.id}
                    className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-sm">{d.name}</p>
                      <p className="text-slate-500">{d.region} • {d.recommendedDuration}</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        patchEntity("destination", d.id, { isPublished: !d.isPublished })
                      }
                    >
                      {d.isPublished ? "Published" : "Hidden"}
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {tab === "customers" && (
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 text-xs space-y-2">
                {data.enquiries.length === 0 && data.bookings.length === 0 ? (
                  <p className="text-slate-500">No customers logged yet.</p>
                ) : (
                  Array.from(
                    new Map(
                      [...data.enquiries, ...data.bookings].map((x) => [
                        x.mobile,
                        { name: x.fullName, mobile: x.mobile, email: x.email || "—" },
                      ])
                    ).values()
                  ).map((c) => (
                    <div key={c.mobile} className="flex justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800">
                      <span className="font-semibold">{c.name}</span>
                      <span>{c.mobile} • {c.email}</span>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === "vehicles" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.vehicles.map((v) => (
                  <div key={v.id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 text-xs flex justify-between items-center">
                    <div>
                      <p className="font-bold text-sm">{v.name}</p>
                      <p className="text-slate-500">{v.seatingCapacity}</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => patchEntity("vehicle", v.id, { isPublished: !v.isPublished })}
                    >
                      {v.isPublished ? "Active" : "Hidden"}
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {tab === "coupons" && (
              <div className="space-y-6">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await fetch("/api/admin/data", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        entity: "coupon",
                        data: {
                          code: newCouponCode.toUpperCase(),
                          title: newCouponTitle,
                          category: "Seasonal Holiday Offers",
                          description: "Admin-configured promotional offer.",
                          discountType: "percentage",
                          discountValue: Number(newCouponVal) || 5,
                          minBookingAmountInr: 10000,
                          maxDiscountInr: 3000,
                          eligiblePackageSlugs: [],
                          validFrom: new Date().toISOString(),
                          validUntil: new Date(Date.now() + 90 * 86400_000).toISOString(),
                          usageLimit: 100,
                          timesUsed: 0,
                          isActive: true,
                        },
                      }),
                    });
                    setNewCouponCode("");
                    setNewCouponTitle("");
                    showToast("Created new coupon.");
                    fetchAdminData();
                  }}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 grid grid-cols-1 sm:grid-cols-4 gap-3"
                >
                  <input
                    required
                    value={newCouponCode}
                    onChange={(e) => setNewCouponCode(e.target.value)}
                    placeholder="CODE (e.g. JSRWINTER)"
                    className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs uppercase"
                  />
                  <input
                    required
                    value={newCouponTitle}
                    onChange={(e) => setNewCouponTitle(e.target.value)}
                    placeholder="Offer Title"
                    className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={newCouponVal}
                    onChange={(e) => setNewCouponVal(e.target.value)}
                    placeholder="% Discount"
                    className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                  />
                  <Button type="submit" variant="emerald" size="sm">
                    <Plus className="w-3.5 h-3.5" />
                    Add Coupon
                  </Button>
                </form>

                <div className="space-y-2">
                  {data.coupons.map((c) => (
                    <div key={c.id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-sm">
                          <span className="font-mono text-emerald-600">{c.code}</span> — {c.title}
                        </p>
                        <p className="text-slate-500">
                          {c.discountValue}% off • Min ₹{c.minBookingAmountInr} • Used {c.timesUsed} times
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => patchEntity("coupon", c.id, { isActive: !c.isActive })}
                        >
                          {c.isActive ? "Active (Click to Pause)" : "Inactive (Click to Activate)"}
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => deleteEntity("coupon", c.id, c.code)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "payments" && (
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 text-xs">
                {data.payments.length === 0 ? (
                  <p className="text-slate-500">
                    No Razorpay transactions recorded yet. Online payments activate when ENABLE_ONLINE_PAYMENTS=true and Razorpay keys are configured.
                  </p>
                ) : (
                  data.payments.map((p) => (
                    <div key={p.id} className="flex justify-between p-2.5 border-b border-slate-100 dark:border-slate-800">
                      <span>{p.receiptNumber} • {p.bookingReference}</span>
                      <span>₹{p.amountInr} ({p.status})</span>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === "callbacks" && (
              <div className="space-y-2">
                {data.callbacks.length === 0 ? (
                  <p className="text-xs text-slate-500">No callback requests yet.</p>
                ) : (
                  data.callbacks.map((c) => (
                    <div key={c.id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex justify-between items-center text-xs">
                      <div>
                        <p className="font-bold">{c.customerName} ({c.phone})</p>
                        <p className="text-slate-500">{c.enquiryCategory} • {c.preferredTime}</p>
                      </div>
                      <select
                        value={c.status}
                        onChange={(ev) => patchEntity("callback", c.id, { status: ev.target.value })}
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1"
                      >
                        <option value="pending">pending</option>
                        <option value="scheduled">scheduled</option>
                        <option value="completed">completed</option>
                        <option value="cancelled">cancelled</option>
                      </select>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === "reviews" && (
              <div className="space-y-3">
                {data.reviews.length === 0 ? (
                  <p className="text-xs text-slate-500">No customer reviews submitted yet.</p>
                ) : (
                  data.reviews.map((r) => (
                    <div key={r.id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap justify-between items-center gap-3 text-xs">
                      <div className="max-w-xl">
                        <p className="font-bold">{r.customerName} — {r.rating}/5 ({r.destination})</p>
                        <p className="text-slate-600 dark:text-slate-300 mt-1">{r.reviewText}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="emerald"
                          size="sm"
                          onClick={() => patchEntity("review", r.id, { status: "approved", isVerified: true })}
                        >
                          Approve
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => patchEntity("review", r.id, { status: "rejected" })}
                        >
                          Reject
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => deleteEntity("review", r.id, r.customerName)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === "blog" && (
              <div className="space-y-5">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await fetch("/api/admin/data", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        entity: "blog",
                        data: {
                          slug: newBlogTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
                          title: newBlogTitle,
                          category: newBlogCategory,
                          excerpt: newBlogContent.slice(0, 140),
                          content: newBlogContent,
                          coverImage: "/images/hero-darjeeling.jpg",
                          authorName: user?.fullName || "JSR Travel Desk",
                          readTimeMinutes: 3,
                          tags: [newBlogCategory],
                          isPublished: true,
                          publishedAt: new Date().toISOString(),
                        },
                      }),
                    });
                    setNewBlogTitle("");
                    setNewBlogContent("");
                    showToast("Published new blog article.");
                    fetchAdminData();
                  }}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3"
                >
                  <p className="font-bold text-xs">Create New Travel Guide Article</p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input
                      required
                      value={newBlogTitle}
                      onChange={(e) => setNewBlogTitle(e.target.value)}
                      placeholder="Article Title"
                      className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                    />
                    <input
                      value={newBlogCategory}
                      onChange={(e) => setNewBlogCategory(e.target.value)}
                      placeholder="Category"
                      className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                    />
                  </div>
                  <textarea
                    required
                    rows={3}
                    value={newBlogContent}
                    onChange={(e) => setNewBlogContent(e.target.value)}
                    placeholder="Article content..."
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                  />
                  <Button type="submit" variant="emerald" size="sm">
                    Publish Article
                  </Button>
                </form>

                <div className="space-y-2">
                  {data.blogPosts.map((post) => (
                    <div key={post.id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex justify-between items-center text-xs">
                      <div>
                        <p className="font-bold">{post.title}</p>
                        <p className="text-slate-500">{post.category}</p>
                      </div>
                      <Button variant="destructive" size="sm" onClick={() => deleteEntity("blog", post.id, post.title)}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "gallery" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {data.gallery.map((g) => (
                  <div key={g.id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex justify-between items-center text-xs">
                    <div>
                      <p className="font-bold">{g.title}</p>
                      <p className="text-slate-500">{g.category} • {g.location}</p>
                    </div>
                    <Button variant="destructive" size="sm" onClick={() => deleteEntity("gallery", g.id, g.title)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {tab === "newsletter" && (
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 text-xs space-y-2">
                {data.subscribers.length === 0 ? (
                  <p className="text-slate-500">No newsletter subscribers yet.</p>
                ) : (
                  data.subscribers.map((s) => (
                    <div key={s.id} className="flex justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800">
                      <span>{s.name} ({s.email})</span>
                      <span className={s.isSubscribed ? "text-emerald-600 font-semibold" : "text-slate-400"}>
                        {s.isSubscribed ? "Subscribed" : "Unsubscribed"}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === "chatbot" && (
              <div className="space-y-4">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await fetch("/api/admin/data", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        entity: "chatbotKB",
                        data: {
                          topic: newKbTopic,
                          keywords: newKbKeywords.split(",").map((k) => k.trim()).filter(Boolean),
                          answer: newKbAnswer,
                          isActive: true,
                        },
                      }),
                    });
                    setNewKbTopic("");
                    setNewKbKeywords("");
                    setNewKbAnswer("");
                    showToast("Added Chatbot KB entry.");
                    fetchAdminData();
                  }}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3"
                >
                  <p className="font-bold text-xs">Add Automated Assistant Knowledge Base Answer</p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input
                      required
                      value={newKbTopic}
                      onChange={(e) => setNewKbTopic(e.target.value)}
                      placeholder="Topic (e.g. Bhutan Permits)"
                      className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                    />
                    <input
                      required
                      value={newKbKeywords}
                      onChange={(e) => setNewKbKeywords(e.target.value)}
                      placeholder="Comma keywords (bhutan, permit, passport)"
                      className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                    />
                  </div>
                  <textarea
                    required
                    rows={2}
                    value={newKbAnswer}
                    onChange={(e) => setNewKbAnswer(e.target.value)}
                    placeholder="Verified business-approved reply..."
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                  />
                  <Button type="submit" variant="emerald" size="sm">
                    Save KB Entry
                  </Button>
                </form>

                <div className="space-y-2">
                  {data.chatbotKB.map((kb) => (
                    <div key={kb.id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex justify-between items-start gap-3 text-xs">
                      <div>
                        <p className="font-bold">{kb.topic}</p>
                        <p className="text-slate-500">Keywords: {kb.keywords.join(", ")}</p>
                        <p className="mt-1 text-slate-700 dark:text-slate-300">{kb.answer}</p>
                      </div>
                      <Button variant="destructive" size="sm" onClick={() => deleteEntity("chatbotKB", kb.id, kb.topic)}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "notifications" && (
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2 text-xs">
                {data.notifications.length === 0 ? (
                  <p className="text-slate-500">No notification dispatches logged yet.</p>
                ) : (
                  data.notifications.map((n) => (
                    <div key={n.id} className="flex flex-wrap justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 gap-2">
                      <span>
                        <strong>[{n.channel}]</strong> {n.referenceCode} → {n.recipient}: {n.detail}
                      </span>
                      <span className="font-semibold uppercase">{n.status}</span>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === "settings" && (
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 text-xs">
                <h2 className="font-bold text-sm flex items-center gap-2">
                  <Globe className="w-4 h-4 text-emerald-600" />
                  Website Content, Business Hours &amp; SEO Metadata
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold mb-1">SEO Site Title</label>
                    <input
                      defaultValue={data.settings.seoSiteTitle}
                      onBlur={(e) =>
                        patchEntity("settings", undefined, { seoSiteTitle: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Confirmed Business Hours Note</label>
                    <input
                      defaultValue={data.settings.businessHours}
                      onBlur={(e) =>
                        patchEntity("settings", undefined, { businessHours: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold mb-1">SEO Meta Description</label>
                  <textarea
                    rows={2}
                    defaultValue={data.settings.seoMetaDescription}
                    onBlur={(e) =>
                      patchEntity("settings", undefined, { seoMetaDescription: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                  />
                </div>
              </div>
            )}

            {tab === "audit" && (
              <div className="space-y-6">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await fetch("/api/admin/auth", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        action: "change_password",
                        password: curPwd,
                        newPassword: nextPwd,
                      }),
                    });
                    if (res.ok) {
                      setCurPwd("");
                      setNextPwd("");
                      showToast("Admin password updated.");
                    } else {
                      const d = await res.json();
                      showToast(d.error || "Password update failed.");
                    }
                  }}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 grid sm:grid-cols-3 gap-3 items-end text-xs"
                >
                  <div>
                    <label className="block font-semibold mb-1">Current Password</label>
                    <input
                      required
                      type="password"
                      value={curPwd}
                      onChange={(e) => setCurPwd(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">New Password (Min 8 chars)</label>
                    <input
                      required
                      type="password"
                      minLength={8}
                      value={nextPwd}
                      onChange={(e) => setNextPwd(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                    />
                  </div>
                  <Button type="submit" variant="emerald" size="sm">
                    <KeyRound className="w-3.5 h-3.5" />
                    Update Password
                  </Button>
                </form>

                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2 text-xs">
                  <h2 className="font-bold text-sm">Security &amp; Admin Audit Logs</h2>
                  {data.auditLogs.map((log) => (
                    <div key={log.id} className="flex justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800">
                      <span>
                        <strong>{log.action}</strong> ({log.entityType}) — {log.details}
                      </span>
                      <span className="text-slate-400">
                        {log.actorEmail} • {new Date(log.createdAt).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
