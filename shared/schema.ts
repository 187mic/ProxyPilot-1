import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const proxies = pgTable("proxies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ip: text("ip").notNull(),
  port: integer("port").notNull(),
  type: text("type").notNull(),
  country: text("country"),
  countryCode: text("country_code"),
  anonymity: text("anonymity"),
  speed: integer("speed"),
  isWorking: boolean("is_working").default(false),
  lastChecked: timestamp("last_checked"),
  checkedCount: integer("checked_count").default(0),
  successCount: integer("success_count").default(0),
  discoveredAt: timestamp("discovered_at").defaultNow(),
});

export const insertProxySchema = createInsertSchema(proxies).omit({
  id: true,
  discoveredAt: true,
});

export type InsertProxy = z.infer<typeof insertProxySchema>;
export type Proxy = typeof proxies.$inferSelect;

export type ProxyType = "HTTP" | "HTTPS" | "SOCKS4" | "SOCKS5";
export type AnonymityLevel = "Elite" | "Anonymous" | "Transparent" | "Unknown";

export interface ProxyStats {
  total: number;
  active: number;
  successRate: number;
  avgResponseTime: number;
  byType: Record<ProxyType, number>;
  byCountry: Record<string, number>;
  recentChecks: Array<{
    timestamp: string;
    successRate: number;
  }>;
}

export interface ProxyFilter {
  type?: ProxyType[];
  country?: string[];
  minSpeed?: number;
  maxSpeed?: number;
  anonymity?: AnonymityLevel[];
  workingOnly?: boolean;
  search?: string;
}

export const exportProxySchema = z.object({
  format: z.enum(["txt", "json", "csv"]),
  workingOnly: z.boolean().default(true),
  includeMetadata: z.boolean().default(false),
});

export type ExportProxyRequest = z.infer<typeof exportProxySchema>;
