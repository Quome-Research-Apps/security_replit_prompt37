import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, registerAuthRoutes } from "./replit_integrations/auth";
import { z } from "zod";
import multer from "multer";

const upload = multer({ storage: multer.memoryStorage() });

// Validation schemas
const companySchema = z.object({
  name: z.string().min(1),
  industry: z.string().nullable().optional(),
  website: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  address: z.string().nullable().optional(),
  city: z.string().nullable().optional(),
  state: z.string().nullable().optional(),
  country: z.string().nullable().optional(),
  employeeCount: z.number().nullable().optional(),
  annualRevenue: z.string().nullable().optional(),
});

const contactSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email().nullable().optional(),
  phone: z.string().nullable().optional(),
  jobTitle: z.string().nullable().optional(),
  companyId: z.string().nullable().optional(),
  isPrimary: z.boolean().optional(),
});

const dealSchema = z.object({
  title: z.string().min(1),
  value: z.string().min(1),
  stage: z.enum(["lead", "qualified", "proposal", "negotiation", "closed_won", "closed_lost"]).optional(),
  probability: z.number().min(0).max(100).optional(),
  expectedCloseDate: z.string().nullable().optional(),
  companyId: z.string().nullable().optional(),
  contactId: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
});

const activitySchema = z.object({
  type: z.enum(["call", "email", "meeting", "note"]),
  subject: z.string().min(1),
  description: z.string().nullable().optional(),
  contactId: z.string().nullable().optional(),
  dealId: z.string().nullable().optional(),
  companyId: z.string().nullable().optional(),
  scheduledAt: z.string().nullable().optional(),
  completedAt: z.string().nullable().optional(),
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup authentication
  await setupAuth(app);
  registerAuthRoutes(app);

  // Helper to get user ID from request
  const getUserId = (req: any): string => {
    return req.user?.claims?.sub || "anonymous";
  };

  // ============= COMPANIES =============
  app.get("/api/companies", isAuthenticated, async (req, res) => {
    try {
      const companies = await storage.getCompanies();
      res.json(companies);
    } catch (error) {
      console.error("Error fetching companies:", error);
      res.status(500).json({ message: "Failed to fetch companies" });
    }
  });

  app.get("/api/companies/:id", isAuthenticated, async (req, res) => {
    try {
      const company = await storage.getCompany(req.params.id);
      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }
      res.json(company);
    } catch (error) {
      console.error("Error fetching company:", error);
      res.status(500).json({ message: "Failed to fetch company" });
    }
  });

  app.post("/api/companies", isAuthenticated, async (req, res) => {
    try {
      const data = companySchema.parse(req.body);
      const company = await storage.createCompany(data as any);
      res.status(201).json(company);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error creating company:", error);
      res.status(500).json({ message: "Failed to create company" });
    }
  });

  app.patch("/api/companies/:id", isAuthenticated, async (req, res) => {
    try {
      const data = companySchema.partial().parse(req.body);
      const company = await storage.updateCompany(req.params.id, data as any);
      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }
      res.json(company);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error updating company:", error);
      res.status(500).json({ message: "Failed to update company" });
    }
  });

  app.delete("/api/companies/:id", isAuthenticated, async (req, res) => {
    try {
      await storage.deleteCompany(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting company:", error);
      res.status(500).json({ message: "Failed to delete company" });
    }
  });

  // ============= CONTACTS =============
  app.get("/api/contacts", isAuthenticated, async (req, res) => {
    try {
      const contacts = await storage.getContacts();
      res.json(contacts);
    } catch (error) {
      console.error("Error fetching contacts:", error);
      res.status(500).json({ message: "Failed to fetch contacts" });
    }
  });

  app.get("/api/contacts/:id", isAuthenticated, async (req, res) => {
    try {
      const contact = await storage.getContact(req.params.id);
      if (!contact) {
        return res.status(404).json({ message: "Contact not found" });
      }
      res.json(contact);
    } catch (error) {
      console.error("Error fetching contact:", error);
      res.status(500).json({ message: "Failed to fetch contact" });
    }
  });

  app.post("/api/contacts", isAuthenticated, async (req, res) => {
    try {
      const data = contactSchema.parse(req.body);
      const userId = getUserId(req);
      const contact = await storage.createContact({ ...data, ownerId: userId } as any);
      res.status(201).json(contact);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error creating contact:", error);
      res.status(500).json({ message: "Failed to create contact" });
    }
  });

  app.patch("/api/contacts/:id", isAuthenticated, async (req, res) => {
    try {
      const data = contactSchema.partial().parse(req.body);
      const contact = await storage.updateContact(req.params.id, data as any);
      if (!contact) {
        return res.status(404).json({ message: "Contact not found" });
      }
      res.json(contact);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error updating contact:", error);
      res.status(500).json({ message: "Failed to update contact" });
    }
  });

  app.delete("/api/contacts/:id", isAuthenticated, async (req, res) => {
    try {
      await storage.deleteContact(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting contact:", error);
      res.status(500).json({ message: "Failed to delete contact" });
    }
  });

  // ============= DEALS =============
  app.get("/api/deals", isAuthenticated, async (req, res) => {
    try {
      const deals = await storage.getDeals();
      res.json(deals);
    } catch (error) {
      console.error("Error fetching deals:", error);
      res.status(500).json({ message: "Failed to fetch deals" });
    }
  });

  app.get("/api/deals/:id", isAuthenticated, async (req, res) => {
    try {
      const deal = await storage.getDeal(req.params.id);
      if (!deal) {
        return res.status(404).json({ message: "Deal not found" });
      }
      res.json(deal);
    } catch (error) {
      console.error("Error fetching deal:", error);
      res.status(500).json({ message: "Failed to fetch deal" });
    }
  });

  app.post("/api/deals", isAuthenticated, async (req, res) => {
    try {
      const data = dealSchema.parse(req.body);
      const userId = getUserId(req);
      const deal = await storage.createDeal({ ...data, ownerId: userId } as any);
      res.status(201).json(deal);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error creating deal:", error);
      res.status(500).json({ message: "Failed to create deal" });
    }
  });

  app.patch("/api/deals/:id", isAuthenticated, async (req, res) => {
    try {
      const data = dealSchema.partial().parse(req.body);
      const deal = await storage.updateDeal(req.params.id, data as any);
      if (!deal) {
        return res.status(404).json({ message: "Deal not found" });
      }
      res.json(deal);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error updating deal:", error);
      res.status(500).json({ message: "Failed to update deal" });
    }
  });

  app.delete("/api/deals/:id", isAuthenticated, async (req, res) => {
    try {
      await storage.deleteDeal(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting deal:", error);
      res.status(500).json({ message: "Failed to delete deal" });
    }
  });

  // ============= ACTIVITIES =============
  app.get("/api/activities", isAuthenticated, async (req, res) => {
    try {
      const activities = await storage.getActivities();
      res.json(activities);
    } catch (error) {
      console.error("Error fetching activities:", error);
      res.status(500).json({ message: "Failed to fetch activities" });
    }
  });

  app.get("/api/activities/:id", isAuthenticated, async (req, res) => {
    try {
      const activity = await storage.getActivity(req.params.id);
      if (!activity) {
        return res.status(404).json({ message: "Activity not found" });
      }
      res.json(activity);
    } catch (error) {
      console.error("Error fetching activity:", error);
      res.status(500).json({ message: "Failed to fetch activity" });
    }
  });

  app.post("/api/activities", isAuthenticated, async (req, res) => {
    try {
      const data = activitySchema.parse(req.body);
      const userId = getUserId(req);
      const activity = await storage.createActivity({ ...data, ownerId: userId } as any);
      res.status(201).json(activity);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error creating activity:", error);
      res.status(500).json({ message: "Failed to create activity" });
    }
  });

  app.patch("/api/activities/:id", isAuthenticated, async (req, res) => {
    try {
      const data = activitySchema.partial().parse(req.body);
      const activity = await storage.updateActivity(req.params.id, data as any);
      if (!activity) {
        return res.status(404).json({ message: "Activity not found" });
      }
      res.json(activity);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error updating activity:", error);
      res.status(500).json({ message: "Failed to update activity" });
    }
  });

  app.delete("/api/activities/:id", isAuthenticated, async (req, res) => {
    try {
      await storage.deleteActivity(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting activity:", error);
      res.status(500).json({ message: "Failed to delete activity" });
    }
  });

  // ============= SEARCH =============
  app.get("/api/search", isAuthenticated, async (req, res) => {
    try {
      const query = req.query.query as string || req.query["0"] as string || "";
      if (query.length < 2) {
        return res.json({ contacts: [], companies: [], deals: [] });
      }
      const results = await storage.search(query);
      res.json(results);
    } catch (error) {
      console.error("Error searching:", error);
      res.status(500).json({ message: "Search failed" });
    }
  });

  // ============= DASHBOARD STATS =============
  app.get("/api/dashboard/stats", isAuthenticated, async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // ============= REPORT STATS =============
  app.get("/api/reports/stats", isAuthenticated, async (req, res) => {
    try {
      const stats = await storage.getReportStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching report stats:", error);
      res.status(500).json({ message: "Failed to fetch report stats" });
    }
  });

  // ============= IMPORT =============
  app.post("/api/import/:type", isAuthenticated, upload.single("file"), async (req, res) => {
    try {
      const { type } = req.params;
      const userId = getUserId(req);

      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const csvContent = req.file.buffer.toString("utf-8");
      const lines = csvContent.split("\n").filter(line => line.trim());
      
      if (lines.length < 2) {
        return res.status(400).json({ message: "CSV file is empty or has no data rows" });
      }

      const headers = lines[0].split(",").map(h => h.trim().toLowerCase());
      const results = { imported: 0, failed: 0, errors: [] as string[] };

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(",").map(v => v.trim().replace(/^"|"$/g, ""));
        const row: Record<string, string> = {};
        headers.forEach((header, index) => {
          row[header] = values[index] || "";
        });

        try {
          if (type === "contacts") {
            await storage.createContact({
              firstName: row.firstname || row.first_name || "Unknown",
              lastName: row.lastname || row.last_name || "Unknown",
              email: row.email || null,
              phone: row.phone || null,
              jobTitle: row.jobtitle || row.job_title || null,
              ownerId: userId,
            });
          } else if (type === "companies") {
            await storage.createCompany({
              name: row.name || row.company || "Unknown",
              industry: row.industry || null,
              website: row.website || null,
              phone: row.phone || null,
              address: row.address || null,
              city: row.city || null,
              state: row.state || null,
              country: row.country || null,
              employeeCount: row.employeecount ? parseInt(row.employeecount) : null,
            });
          } else if (type === "deals") {
            await storage.createDeal({
              title: row.title || row.name || "Unknown Deal",
              value: row.value || row.amount || "0",
              stage: (row.stage as any) || "lead",
              probability: row.probability ? parseInt(row.probability) : 10,
              ownerId: userId,
            });
          }
          results.imported++;
        } catch (error: any) {
          results.failed++;
          results.errors.push(`Row ${i}: ${error.message || "Unknown error"}`);
        }
      }

      res.json({ success: true, ...results });
    } catch (error) {
      console.error("Error importing data:", error);
      res.status(500).json({ message: "Import failed" });
    }
  });

  // ============= EXPORT =============
  app.get("/api/export/:type", isAuthenticated, async (req, res) => {
    try {
      const { type } = req.params;
      const fields = (req.query.fields as string || "").split(",").filter(Boolean);

      let data: any[] = [];
      let allFields: string[] = [];

      if (type === "contacts") {
        data = await storage.getContacts();
        allFields = ["firstName", "lastName", "email", "phone", "jobTitle"];
      } else if (type === "companies") {
        data = await storage.getCompanies();
        allFields = ["name", "industry", "website", "phone", "address", "city", "state", "country", "employeeCount"];
      } else if (type === "deals") {
        data = await storage.getDeals();
        allFields = ["title", "value", "stage", "probability", "expectedCloseDate"];
      } else if (type === "activities") {
        data = await storage.getActivities();
        allFields = ["type", "subject", "description", "createdAt"];
      }

      const exportFields = fields.length > 0 ? fields.filter(f => allFields.includes(f)) : allFields;
      
      // Generate CSV
      const csvRows = [exportFields.join(",")];
      data.forEach(item => {
        const row = exportFields.map(field => {
          const value = item[field];
          if (value === null || value === undefined) return "";
          if (typeof value === "string" && (value.includes(",") || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return String(value);
        });
        csvRows.push(row.join(","));
      });

      res.json({ csv: csvRows.join("\n"), count: data.length });
    } catch (error) {
      console.error("Error exporting data:", error);
      res.status(500).json({ message: "Export failed" });
    }
  });

  return httpServer;
}
