import fs from "fs";
import path from "path";
import {
  DEFAULT_WEBSITE_SETTINGS,
  SEED_BLOG_POSTS,
  SEED_CHATBOT_KB,
  SEED_COUPONS,
  SEED_DESTINATIONS,
  SEED_GALLERY,
  SEED_PACKAGES,
  SEED_VEHICLES,
} from "../../data/seed-data";
import { hashPassword } from "../security";
import type {
  AdminUser,
  AuditLogEntry,
  BlogPost,
  BookingRecord,
  CallbackRequestRecord,
  ChatbotKBEntry,
  CouponRecord,
  CustomerUser,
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
} from "../../types/travel";

export interface LocalDatabase {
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
  users: CustomerUser[];
  admins: AdminUser[];
  settings: WebsiteSettings;
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "jsr-db.json");

function buildInitialDb(): LocalDatabase {
  const admins: AdminUser[] = [];
  const bootstrapEmail = process.env.ADMIN_BOOTSTRAP_EMAIL || "admin@jsrtoursandtravels.com";
  const bootstrapPassword = process.env.ADMIN_BOOTSTRAP_PASSWORD;

  if (bootstrapPassword && bootstrapPassword.length >= 8) {
    admins.push({
      id: "admin-bootstrap",
      email: bootstrapEmail.toLowerCase(),
      fullName: "JSR Super Administrator",
      role: "super_admin",
      passwordHash: hashPassword(bootstrapPassword),
      isActive: true,
    });
  }

  return {
    destinations: SEED_DESTINATIONS,
    packages: SEED_PACKAGES,
    vehicles: SEED_VEHICLES,
    enquiries: [],
    bookings: [],
    coupons: SEED_COUPONS,
    reviews: [], // Strictly zero fake reviews or ratings
    callbacks: [],
    subscribers: [],
    blogPosts: SEED_BLOG_POSTS,
    gallery: SEED_GALLERY,
    payments: [],
    notifications: [],
    auditLogs: [],
    chatbotKB: SEED_CHATBOT_KB,
    users: [],
    admins,
    settings: DEFAULT_WEBSITE_SETTINGS,
  };
}

function ensureDbFile(): LocalDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = buildInitialDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalDatabase>;
    const defaults = buildInitialDb();
    return {
      ...defaults,
      ...parsed,
      settings: { ...defaults.settings, ...(parsed.settings || {}) },
    };
  } catch {
    const initial = buildInitialDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
}

export function readDb(): LocalDatabase {
  return ensureDbFile();
}

export function writeDb(nextDb: LocalDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(nextDb, null, 2), "utf8");
}

export function mutateDb<T>(fn: (db: LocalDatabase) => T): T {
  const db = ensureDbFile();
  const result = fn(db);
  writeDb(db);
  return result;
}

export function appendAuditLog(
  db: LocalDatabase,
  entry: Omit<AuditLogEntry, "id" | "createdAt">
): void {
  db.auditLogs.unshift({
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    ...entry,
  });
  if (db.auditLogs.length > 500) {
    db.auditLogs = db.auditLogs.slice(0, 500);
  }
}
