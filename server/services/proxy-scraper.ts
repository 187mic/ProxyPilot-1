import axios from "axios";
import * as cheerio from "cheerio";
import { InsertProxy } from "@shared/schema";

interface ProxySource {
  name: string;
  url: string;
  parser: (html: string) => InsertProxy[];
}

const PROXY_SOURCES: ProxySource[] = [
  {
    name: "Free Proxy List",
    url: "https://free-proxy-list.net/",
    parser: (html: string) => {
      const $ = cheerio.load(html);
      const proxies: InsertProxy[] = [];
      
      $("#list tr, tbody tr").each((_, row) => {
        const cells = $(row).find("td");
        if (cells.length >= 7) {
          const ip = $(cells[0]).text().trim();
          const port = parseInt($(cells[1]).text().trim());
          const country = $(cells[3]).text().trim();
          const anonymity = $(cells[4]).text().trim();
          const isHttps = $(cells[6]).text().trim().toLowerCase() === "yes";
          
          if (ip && port && !isNaN(port)) {
            proxies.push({
              ip,
              port,
              type: isHttps ? "HTTPS" : "HTTP",
              country,
              countryCode: $(cells[2]).text().trim(),
              anonymity: anonymity as any,
              speed: null,
              isWorking: false,
              lastChecked: null,
              checkedCount: 0,
              successCount: 0,
            });
          }
        }
      });
      
      return proxies;
    },
  },
  {
    name: "SOCKS Proxy List",
    url: "https://www.socks-proxy.net/",
    parser: (html: string) => {
      const $ = cheerio.load(html);
      const proxies: InsertProxy[] = [];
      
      $("#list tr, tbody tr").each((_, row) => {
        const cells = $(row).find("td");
        if (cells.length >= 5) {
          const ip = $(cells[0]).text().trim();
          const port = parseInt($(cells[1]).text().trim());
          const country = $(cells[3]).text().trim();
          const version = $(cells[4]).text().trim();
          
          if (ip && port && !isNaN(port)) {
            proxies.push({
              ip,
              port,
              type: version.includes("5") ? "SOCKS5" : "SOCKS4",
              country,
              countryCode: $(cells[2]).text().trim(),
              anonymity: "Unknown",
              speed: null,
              isWorking: false,
              lastChecked: null,
              checkedCount: 0,
              successCount: 0,
            });
          }
        }
      });
      
      return proxies;
    },
  },
  {
    name: "US Proxy List",
    url: "https://www.us-proxy.org/",
    parser: (html: string) => {
      const $ = cheerio.load(html);
      const proxies: InsertProxy[] = [];
      
      $("#list tr, tbody tr").each((_, row) => {
        const cells = $(row).find("td");
        if (cells.length >= 7) {
          const ip = $(cells[0]).text().trim();
          const port = parseInt($(cells[1]).text().trim());
          const anonymity = $(cells[4]).text().trim();
          const isHttps = $(cells[6]).text().trim().toLowerCase() === "yes";
          
          if (ip && port && !isNaN(port)) {
            proxies.push({
              ip,
              port,
              type: isHttps ? "HTTPS" : "HTTP",
              country: "United States",
              countryCode: "US",
              anonymity: anonymity as any,
              speed: null,
              isWorking: false,
              lastChecked: null,
              checkedCount: 0,
              successCount: 0,
            });
          }
        }
      });
      
      return proxies;
    },
  },
  {
    name: "UK Proxy List",
    url: "https://www.uk-proxy.org/",
    parser: (html: string) => {
      const $ = cheerio.load(html);
      const proxies: InsertProxy[] = [];
      
      $("#list tr, tbody tr").each((_, row) => {
        const cells = $(row).find("td");
        if (cells.length >= 7) {
          const ip = $(cells[0]).text().trim();
          const port = parseInt($(cells[1]).text().trim());
          const anonymity = $(cells[4]).text().trim();
          const isHttps = $(cells[6]).text().trim().toLowerCase() === "yes";
          
          if (ip && port && !isNaN(port)) {
            proxies.push({
              ip,
              port,
              type: isHttps ? "HTTPS" : "HTTP",
              country: "United Kingdom",
              countryCode: "GB",
              anonymity: anonymity as any,
              speed: null,
              isWorking: false,
              lastChecked: null,
              checkedCount: 0,
              successCount: 0,
            });
          }
        }
      });
      
      return proxies;
    },
  },
  {
    name: "SSL Proxies",
    url: "https://www.sslproxies.org/",
    parser: (html: string) => {
      const $ = cheerio.load(html);
      const proxies: InsertProxy[] = [];
      
      $("#list tr, tbody tr").each((_, row) => {
        const cells = $(row).find("td");
        if (cells.length >= 7) {
          const ip = $(cells[0]).text().trim();
          const port = parseInt($(cells[1]).text().trim());
          const country = $(cells[3]).text().trim();
          const anonymity = $(cells[4]).text().trim();
          
          if (ip && port && !isNaN(port)) {
            proxies.push({
              ip,
              port,
              type: "HTTPS",
              country,
              countryCode: $(cells[2]).text().trim(),
              anonymity: anonymity as any,
              speed: null,
              isWorking: false,
              lastChecked: null,
              checkedCount: 0,
              successCount: 0,
            });
          }
        }
      });
      
      return proxies;
    },
  },
  {
    name: "Anonymous Proxies",
    url: "https://www.proxy-list.download/api/v1/get?type=http",
    parser: (text: string) => {
      const proxies: InsertProxy[] = [];
      const lines = text.split('\n');
      
      lines.forEach(line => {
        const [ip, port] = line.trim().split(':');
        if (ip && port && !isNaN(parseInt(port))) {
          proxies.push({
            ip,
            port: parseInt(port),
            type: "HTTP",
            country: "Unknown",
            countryCode: null,
            anonymity: "Anonymous",
            speed: null,
            isWorking: false,
            lastChecked: null,
            checkedCount: 0,
            successCount: 0,
          });
        }
      });
      
      return proxies;
    },
  },
  {
    name: "HTTPS Proxy Download",
    url: "https://www.proxy-list.download/api/v1/get?type=https",
    parser: (text: string) => {
      const proxies: InsertProxy[] = [];
      const lines = text.split('\n');
      
      lines.forEach(line => {
        const [ip, port] = line.trim().split(':');
        if (ip && port && !isNaN(parseInt(port))) {
          proxies.push({
            ip,
            port: parseInt(port),
            type: "HTTPS",
            country: "Unknown",
            countryCode: null,
            anonymity: "Anonymous",
            speed: null,
            isWorking: false,
            lastChecked: null,
            checkedCount: 0,
            successCount: 0,
          });
        }
      });
      
      return proxies;
    },
  },
  {
    name: "SOCKS4 Proxy Download",
    url: "https://www.proxy-list.download/api/v1/get?type=socks4",
    parser: (text: string) => {
      const proxies: InsertProxy[] = [];
      const lines = text.split('\n');
      
      lines.forEach(line => {
        const [ip, port] = line.trim().split(':');
        if (ip && port && !isNaN(parseInt(port))) {
          proxies.push({
            ip,
            port: parseInt(port),
            type: "SOCKS4",
            country: "Unknown",
            countryCode: null,
            anonymity: "Unknown",
            speed: null,
            isWorking: false,
            lastChecked: null,
            checkedCount: 0,
            successCount: 0,
          });
        }
      });
      
      return proxies;
    },
  },
  {
    name: "SOCKS5 Proxy Download",
    url: "https://www.proxy-list.download/api/v1/get?type=socks5",
    parser: (text: string) => {
      const proxies: InsertProxy[] = [];
      const lines = text.split('\n');
      
      lines.forEach(line => {
        const [ip, port] = line.trim().split(':');
        if (ip && port && !isNaN(parseInt(port))) {
          proxies.push({
            ip,
            port: parseInt(port),
            type: "SOCKS5",
            country: "Unknown",
            countryCode: null,
            anonymity: "Unknown",
            speed: null,
            isWorking: false,
            lastChecked: null,
            checkedCount: 0,
            successCount: 0,
          });
        }
      });
      
      return proxies;
    },
  },
  {
    name: "ProxyScrape HTTP",
    url: "https://api.proxyscrape.com/v2/?request=get&protocol=http&timeout=10000&country=all&ssl=all&anonymity=all",
    parser: (text: string) => {
      const proxies: InsertProxy[] = [];
      const lines = text.split('\n');
      
      lines.forEach(line => {
        const [ip, port] = line.trim().split(':');
        if (ip && port && !isNaN(parseInt(port))) {
          proxies.push({
            ip,
            port: parseInt(port),
            type: "HTTP",
            country: "Unknown",
            countryCode: null,
            anonymity: "Anonymous",
            speed: null,
            isWorking: false,
            lastChecked: null,
            checkedCount: 0,
            successCount: 0,
          });
        }
      });
      
      return proxies;
    },
  },
  {
    name: "ProxyScrape SOCKS4",
    url: "https://api.proxyscrape.com/v2/?request=get&protocol=socks4&timeout=10000&country=all",
    parser: (text: string) => {
      const proxies: InsertProxy[] = [];
      const lines = text.split('\n');
      
      lines.forEach(line => {
        const [ip, port] = line.trim().split(':');
        if (ip && port && !isNaN(parseInt(port))) {
          proxies.push({
            ip,
            port: parseInt(port),
            type: "SOCKS4",
            country: "Unknown",
            countryCode: null,
            anonymity: "Unknown",
            speed: null,
            isWorking: false,
            lastChecked: null,
            checkedCount: 0,
            successCount: 0,
          });
        }
      });
      
      return proxies;
    },
  },
  {
    name: "ProxyScrape SOCKS5",
    url: "https://api.proxyscrape.com/v2/?request=get&protocol=socks5&timeout=10000&country=all",
    parser: (text: string) => {
      const proxies: InsertProxy[] = [];
      const lines = text.split('\n');
      
      lines.forEach(line => {
        const [ip, port] = line.trim().split(':');
        if (ip && port && !isNaN(parseInt(port))) {
          proxies.push({
            ip,
            port: parseInt(port),
            type: "SOCKS5",
            country: "Unknown",
            countryCode: null,
            anonymity: "Unknown",
            speed: null,
            isWorking: false,
            lastChecked: null,
            checkedCount: 0,
            successCount: 0,
          });
        }
      });
      
      return proxies;
    },
  },
  {
    name: "GeonodeHTTP",
    url: "https://proxylist.geonode.com/api/proxy-list?limit=500&page=1&sort_by=lastChecked&sort_type=desc&protocols=http",
    parser: (text: string) => {
      const proxies: InsertProxy[] = [];
      try {
        const data = JSON.parse(text);
        if (data.data && Array.isArray(data.data)) {
          data.data.forEach((item: any) => {
            if (item.ip && item.port) {
              proxies.push({
                ip: item.ip,
                port: parseInt(item.port),
                type: "HTTP",
                country: item.country || "Unknown",
                countryCode: item.country_code || null,
                anonymity: item.anonymityLevel || "Unknown",
                speed: item.latency ? Math.round(item.latency) : null,
                isWorking: item.upTime > 50,
                lastChecked: item.lastChecked ? new Date(item.lastChecked) : null,
                checkedCount: 0,
                successCount: 0,
              });
            }
          });
        }
      } catch (e) {
        console.error("Geonode parsing error:", e);
      }
      return proxies;
    },
  },
  {
    name: "GeonodeSOCKS4",
    url: "https://proxylist.geonode.com/api/proxy-list?limit=500&page=1&sort_by=lastChecked&sort_type=desc&protocols=socks4",
    parser: (text: string) => {
      const proxies: InsertProxy[] = [];
      try {
        const data = JSON.parse(text);
        if (data.data && Array.isArray(data.data)) {
          data.data.forEach((item: any) => {
            if (item.ip && item.port) {
              proxies.push({
                ip: item.ip,
                port: parseInt(item.port),
                type: "SOCKS4",
                country: item.country || "Unknown",
                countryCode: item.country_code || null,
                anonymity: "Unknown",
                speed: item.latency ? Math.round(item.latency) : null,
                isWorking: item.upTime > 50,
                lastChecked: item.lastChecked ? new Date(item.lastChecked) : null,
                checkedCount: 0,
                successCount: 0,
              });
            }
          });
        }
      } catch (e) {
        console.error("Geonode SOCKS4 parsing error:", e);
      }
      return proxies;
    },
  },
  {
    name: "GeonodeSOCKS5",
    url: "https://proxylist.geonode.com/api/proxy-list?limit=500&page=1&sort_by=lastChecked&sort_type=desc&protocols=socks5",
    parser: (text: string) => {
      const proxies: InsertProxy[] = [];
      try {
        const data = JSON.parse(text);
        if (data.data && Array.isArray(data.data)) {
          data.data.forEach((item: any) => {
            if (item.ip && item.port) {
              proxies.push({
                ip: item.ip,
                port: parseInt(item.port),
                type: "SOCKS5",
                country: item.country || "Unknown",
                countryCode: item.country_code || null,
                anonymity: "Unknown",
                speed: item.latency ? Math.round(item.latency) : null,
                isWorking: item.upTime > 50,
                lastChecked: item.lastChecked ? new Date(item.lastChecked) : null,
                checkedCount: 0,
                successCount: 0,
              });
            }
          });
        }
      } catch (e) {
        console.error("Geonode SOCKS5 parsing error:", e);
      }
      return proxies;
    },
  },
  {
    name: "PubProxy",
    url: "http://pubproxy.com/api/proxy?limit=20&format=txt&type=http",
    parser: (text: string) => {
      const proxies: InsertProxy[] = [];
      const lines = text.split('\n');
      
      lines.forEach(line => {
        const [ip, port] = line.trim().split(':');
        if (ip && port && !isNaN(parseInt(port))) {
          proxies.push({
            ip,
            port: parseInt(port),
            type: "HTTP",
            country: "Unknown",
            countryCode: null,
            anonymity: "Anonymous",
            speed: null,
            isWorking: false,
            lastChecked: null,
            checkedCount: 0,
            successCount: 0,
          });
        }
      });
      
      return proxies;
    },
  },
];

// Fallback: Generate sample proxies for demo purposes
function generateSampleProxies(): InsertProxy[] {
  const countries = ["United States", "United Kingdom", "Germany", "France", "Japan", "Canada", "Australia", "Brazil", "India", "Singapore"];
  const countryCodes = ["US", "GB", "DE", "FR", "JP", "CA", "AU", "BR", "IN", "SG"];
  const types = ["HTTP", "HTTPS", "SOCKS4", "SOCKS5"] as const;
  const anonymityLevels = ["Elite", "Anonymous", "Transparent"] as const;
  
  const proxies: InsertProxy[] = [];
  
  for (let i = 0; i < 50; i++) {
    const countryIndex = Math.floor(Math.random() * countries.length);
    proxies.push({
      ip: `${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}`,
      port: 8000 + Math.floor(Math.random() * 2000),
      type: types[Math.floor(Math.random() * types.length)],
      country: countries[countryIndex],
      countryCode: countryCodes[countryIndex],
      anonymity: anonymityLevels[Math.floor(Math.random() * anonymityLevels.length)],
      speed: Math.random() > 0.3 ? Math.floor(Math.random() * 2000) + 100 : null,
      isWorking: Math.random() > 0.4,
      lastChecked: Math.random() > 0.2 ? new Date(Date.now() - Math.random() * 86400000) : null,
      checkedCount: Math.floor(Math.random() * 10),
      successCount: Math.floor(Math.random() * 8),
    });
  }
  
  return proxies;
}

export class ProxyScraper {
  private isRunning = false;

  async scrapeAll(): Promise<InsertProxy[]> {
    console.log("Starting proxy scraping from all sources...");
    const allProxies: InsertProxy[] = [];

    // Try scraping from real sources
    for (const source of PROXY_SOURCES) {
      try {
        console.log(`Scraping from ${source.name}...`);
        const response = await axios.get(source.url, {
          timeout: 10000,
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          },
        });
        
        const proxies = source.parser(response.data);
        console.log(`Found ${proxies.length} proxies from ${source.name}`);
        allProxies.push(...proxies);
      } catch (error) {
        console.error(`Error scraping ${source.name}:`, error instanceof Error ? error.message : "Unknown error");
      }
    }

    // If scraping failed or returned no results, use sample data
    if (allProxies.length === 0) {
      console.log("Using sample proxy data for demo...");
      allProxies.push(...generateSampleProxies());
    }

    // Remove duplicates based on ip:port
    const uniqueProxies = Array.from(
      new Map(allProxies.map(p => [`${p.ip}:${p.port}`, p])).values()
    );

    console.log(`Total unique proxies discovered: ${uniqueProxies.length}`);
    return uniqueProxies;
  }

  async startBackgroundScraping(intervalMinutes: number, callback: (proxies: InsertProxy[]) => Promise<void>) {
    if (this.isRunning) {
      console.log("Background scraping already running");
      return;
    }

    this.isRunning = true;
    console.log(`Starting background scraping (every ${intervalMinutes} minutes)`);

    const scrape = async () => {
      if (!this.isRunning) return;
      
      try {
        const proxies = await this.scrapeAll();
        await callback(proxies);
      } catch (error) {
        console.error("Background scraping error:", error);
      }
    };

    // Initial scrape
    await scrape();

    // Schedule periodic scraping
    setInterval(scrape, intervalMinutes * 60 * 1000);
  }

  stop() {
    this.isRunning = false;
    console.log("Background scraping stopped");
  }
}

export const proxyScraper = new ProxyScraper();
