import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { proxyScraper } from "./services/proxy-scraper";
import { proxyValidator } from "./services/proxy-validator";
import { z } from "zod";
import { exportProxySchema, type ProxyFilter } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all proxies with optional filtering
  app.get("/api/proxies", async (req, res) => {
    try {
      const filter: ProxyFilter = {
        type: req.query.type ? (Array.isArray(req.query.type) ? req.query.type : [req.query.type]) as any : undefined,
        country: req.query.country ? (Array.isArray(req.query.country) ? req.query.country : [req.query.country]) as any : undefined,
        anonymity: req.query.anonymity ? (Array.isArray(req.query.anonymity) ? req.query.anonymity : [req.query.anonymity]) as any : undefined,
        minSpeed: req.query.minSpeed ? parseInt(req.query.minSpeed as string) : undefined,
        maxSpeed: req.query.maxSpeed ? parseInt(req.query.maxSpeed as string) : undefined,
        workingOnly: req.query.workingOnly === "true",
        search: req.query.search as string | undefined,
      };

      const proxies = await storage.getAllProxies(filter);
      res.json(proxies);
    } catch (error) {
      console.error("Error fetching proxies:", error);
      res.status(500).json({ error: "Failed to fetch proxies" });
    }
  });

  // Get proxy statistics
  app.get("/api/proxies/stats", async (_req, res) => {
    try {
      const stats = await storage.getProxyStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ error: "Failed to fetch statistics" });
    }
  });

  // Trigger validation for all proxies
  app.post("/api/proxies/check-all", async (_req, res) => {
    try {
      // Don't await - run in background
      proxyValidator.checkAllProxies().catch(err => {
        console.error("Background validation error:", err);
      });
      
      res.json({ message: "Validation started for all proxies" });
    } catch (error) {
      console.error("Error starting validation:", error);
      res.status(500).json({ error: "Failed to start validation" });
    }
  });

  // Check a single proxy
  app.post("/api/proxies/:id/check", async (req, res) => {
    try {
      const { id } = req.params;
      const isWorking = await proxyValidator.checkProxyById(id);
      res.json({ isWorking });
    } catch (error) {
      console.error("Error checking proxy:", error);
      res.status(500).json({ error: "Failed to check proxy" });
    }
  });

  // Delete a proxy
  app.delete("/api/proxies/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteProxy(id);
      
      if (!deleted) {
        return res.status(404).json({ error: "Proxy not found" });
      }
      
      res.json({ message: "Proxy deleted successfully" });
    } catch (error) {
      console.error("Error deleting proxy:", error);
      res.status(500).json({ error: "Failed to delete proxy" });
    }
  });

  // Export proxies
  app.post("/api/proxies/export", async (req, res) => {
    try {
      const { format, workingOnly, includeMetadata } = exportProxySchema.parse(req.body);
      
      const filter: ProxyFilter = workingOnly ? { workingOnly: true } : {};
      const proxies = await storage.getAllProxies(filter);

      let content = "";
      let filename = "";

      switch (format) {
        case "txt":
          content = proxies.map(p => `${p.ip}:${p.port}`).join("\n");
          filename = `proxies_${Date.now()}.txt`;
          break;

        case "json":
          if (includeMetadata) {
            content = JSON.stringify(proxies, null, 2);
          } else {
            content = JSON.stringify(
              proxies.map(p => ({
                ip: p.ip,
                port: p.port,
                type: p.type,
              })),
              null,
              2
            );
          }
          filename = `proxies_${Date.now()}.json`;
          break;

        case "csv":
          const headers = includeMetadata
            ? ["IP", "Port", "Type", "Country", "Speed", "Anonymity", "Working"]
            : ["IP", "Port", "Type"];
          
          const rows = proxies.map(p =>
            includeMetadata
              ? [p.ip, p.port, p.type, p.country || "Unknown", p.speed || "N/A", p.anonymity || "Unknown", p.isWorking]
              : [p.ip, p.port, p.type]
          );

          content = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
          filename = `proxies_${Date.now()}.csv`;
          break;
      }

      res.json({ content, filename });
    } catch (error) {
      console.error("Error exporting proxies:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid export parameters" });
      }
      res.status(500).json({ error: "Failed to export proxies" });
    }
  });

  // Initialize background services
  console.log("Initializing proxy scraper and validator...");
  
  // Start background scraping (every 30 minutes)
  proxyScraper.startBackgroundScraping(30, async (scrapedProxies) => {
    console.log(`Scraped ${scrapedProxies.length} proxies, saving to storage...`);
    
    // Only add new proxies that don't already exist
    const existing = await storage.getAllProxies();
    const existingKeys = new Set(existing.map(p => `${p.ip}:${p.port}`));
    
    const newProxies = scrapedProxies.filter(p => !existingKeys.has(`${p.ip}:${p.port}`));
    
    if (newProxies.length > 0) {
      await storage.createProxies(newProxies);
      console.log(`Added ${newProxies.length} new proxies`);
    } else {
      console.log("No new proxies to add");
    }
  }).catch(err => {
    console.error("Error starting background scraping:", err);
  });

  // Start hourly validation
  proxyValidator.scheduleHourlyValidation();

  const httpServer = createServer(app);
  return httpServer;
}
