import { type Proxy, type InsertProxy, type ProxyStats, type ProxyFilter } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Proxy operations
  getAllProxies(filter?: ProxyFilter): Promise<Proxy[]>;
  getProxy(id: string): Promise<Proxy | undefined>;
  createProxy(proxy: InsertProxy): Promise<Proxy>;
  updateProxy(id: string, updates: Partial<Proxy>): Promise<Proxy | undefined>;
  deleteProxy(id: string): Promise<boolean>;
  
  // Proxy validation and stats
  getProxyStats(): Promise<ProxyStats>;
  checkProxy(id: string): Promise<boolean>;
  
  // Bulk operations
  createProxies(proxies: InsertProxy[]): Promise<Proxy[]>;
  deleteInactiveProxies(): Promise<number>;
}

export class MemStorage implements IStorage {
  private proxies: Map<string, Proxy>;

  constructor() {
    this.proxies = new Map();
  }

  async getAllProxies(filter?: ProxyFilter): Promise<Proxy[]> {
    let proxies = Array.from(this.proxies.values());

    if (filter) {
      if (filter.type && filter.type.length > 0) {
        proxies = proxies.filter(p => filter.type!.includes(p.type as any));
      }
      if (filter.country && filter.country.length > 0) {
        proxies = proxies.filter(p => p.country && filter.country!.includes(p.country));
      }
      if (filter.anonymity && filter.anonymity.length > 0) {
        proxies = proxies.filter(p => p.anonymity && filter.anonymity!.includes(p.anonymity as any));
      }
      if (filter.workingOnly) {
        proxies = proxies.filter(p => p.isWorking);
      }
      if (filter.minSpeed !== undefined) {
        proxies = proxies.filter(p => p.speed !== null && p.speed >= filter.minSpeed!);
      }
      if (filter.maxSpeed !== undefined) {
        proxies = proxies.filter(p => p.speed !== null && p.speed <= filter.maxSpeed!);
      }
      if (filter.search) {
        const query = filter.search.toLowerCase();
        proxies = proxies.filter(p => 
          p.ip.toLowerCase().includes(query) ||
          p.port.toString().includes(query) ||
          p.type.toLowerCase().includes(query) ||
          (p.country?.toLowerCase() || "").includes(query)
        );
      }
    }

    return proxies;
  }

  async getProxy(id: string): Promise<Proxy | undefined> {
    return this.proxies.get(id);
  }

  async createProxy(insertProxy: InsertProxy): Promise<Proxy> {
    const id = randomUUID();
    const proxy: Proxy = {
      ...insertProxy,
      id,
      discoveredAt: new Date(),
      checkedCount: insertProxy.checkedCount || 0,
      successCount: insertProxy.successCount || 0,
      isWorking: insertProxy.isWorking || false,
    };
    this.proxies.set(id, proxy);
    return proxy;
  }

  async updateProxy(id: string, updates: Partial<Proxy>): Promise<Proxy | undefined> {
    const proxy = this.proxies.get(id);
    if (!proxy) return undefined;

    const updated = { ...proxy, ...updates };
    this.proxies.set(id, updated);
    return updated;
  }

  async deleteProxy(id: string): Promise<boolean> {
    return this.proxies.delete(id);
  }

  async getProxyStats(): Promise<ProxyStats> {
    const allProxies = Array.from(this.proxies.values());
    const workingProxies = allProxies.filter(p => p.isWorking);
    
    const totalChecked = allProxies.reduce((sum, p) => sum + (p.checkedCount || 0), 0);
    const totalSuccess = allProxies.reduce((sum, p) => sum + (p.successCount || 0), 0);
    
    const byType: Record<string, number> = {};
    const byCountry: Record<string, number> = {};
    
    allProxies.forEach(p => {
      byType[p.type] = (byType[p.type] || 0) + 1;
      if (p.country) {
        byCountry[p.country] = (byCountry[p.country] || 0) + 1;
      }
    });

    const speeds = workingProxies.filter(p => p.speed !== null).map(p => p.speed!);
    const avgResponseTime = speeds.length > 0 
      ? Math.round(speeds.reduce((a, b) => a + b, 0) / speeds.length)
      : 0;

    // Generate recent checks data (mock for now, would be real data with timestamps)
    const recentChecks = Array.from({ length: 7 }, (_, i) => ({
      timestamp: new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000).toISOString(),
      successRate: Math.round((totalSuccess / Math.max(totalChecked, 1)) * 100),
    }));

    return {
      total: allProxies.length,
      active: workingProxies.length,
      successRate: totalChecked > 0 ? Math.round((totalSuccess / totalChecked) * 100) : 0,
      avgResponseTime,
      byType: byType as any,
      byCountry,
      recentChecks,
    };
  }

  async checkProxy(id: string): Promise<boolean> {
    const proxy = this.proxies.get(id);
    if (!proxy) return false;

    // This will be implemented properly in the backend with actual HTTP checks
    return true;
  }

  async createProxies(insertProxies: InsertProxy[]): Promise<Proxy[]> {
    const created: Proxy[] = [];
    for (const insertProxy of insertProxies) {
      const proxy = await this.createProxy(insertProxy);
      created.push(proxy);
    }
    return created;
  }

  async deleteInactiveProxies(): Promise<number> {
    const inactiveProxies = Array.from(this.proxies.values()).filter(p => !p.isWorking);
    let deleted = 0;
    for (const proxy of inactiveProxies) {
      if (this.proxies.delete(proxy.id)) {
        deleted++;
      }
    }
    return deleted;
  }
}

export const storage = new MemStorage();
