import {
  companies,
  contacts,
  deals,
  activities,
  teamMembers,
  type Company,
  type InsertCompany,
  type Contact,
  type InsertContact,
  type Deal,
  type InsertDeal,
  type Activity,
  type InsertActivity,
  type TeamMember,
  type InsertTeamMember,
  type ContactWithCompany,
  type DealWithRelations,
  type ActivityWithRelations,
} from "@shared/schema";
import { db } from "./db";
import { eq, like, or, desc, sql, and, inArray } from "drizzle-orm";

// CRM Storage Interface
export interface IStorage {
  // Companies
  getCompanies(ownerId?: string): Promise<Company[]>;
  getCompany(id: string): Promise<Company | undefined>;
  getCompanyByName(name: string): Promise<Company | undefined>;
  createCompany(company: InsertCompany): Promise<Company>;
  updateCompany(id: string, company: Partial<InsertCompany>): Promise<Company | undefined>;
  deleteCompany(id: string): Promise<boolean>;

  // Contacts
  getContacts(ownerId?: string): Promise<ContactWithCompany[]>;
  getContact(id: string): Promise<ContactWithCompany | undefined>;
  getContactByEmail(email: string): Promise<Contact | undefined>;
  createContact(contact: InsertContact): Promise<Contact>;
  updateContact(id: string, contact: Partial<InsertContact>): Promise<Contact | undefined>;
  deleteContact(id: string): Promise<boolean>;

  // Deals
  getDeals(ownerId?: string): Promise<DealWithRelations[]>;
  getDeal(id: string): Promise<DealWithRelations | undefined>;
  createDeal(deal: InsertDeal): Promise<Deal>;
  updateDeal(id: string, deal: Partial<InsertDeal>): Promise<Deal | undefined>;
  deleteDeal(id: string): Promise<boolean>;

  // Activities
  getActivities(ownerId?: string): Promise<ActivityWithRelations[]>;
  getActivity(id: string): Promise<ActivityWithRelations | undefined>;
  createActivity(activity: InsertActivity): Promise<Activity>;
  updateActivity(id: string, activity: Partial<InsertActivity>): Promise<Activity | undefined>;
  deleteActivity(id: string): Promise<boolean>;

  // Team Members
  getTeamMember(userId: string): Promise<TeamMember | undefined>;
  createTeamMember(member: InsertTeamMember): Promise<TeamMember>;
  getTeamMembers(managerId?: string): Promise<TeamMember[]>;

  // Search
  search(query: string, ownerId?: string): Promise<{
    contacts: Contact[];
    companies: Company[];
    deals: Deal[];
  }>;

  // Dashboard Stats
  getDashboardStats(ownerId?: string): Promise<{
    totalDeals: number;
    totalValue: number;
    wonDeals: number;
    wonValue: number;
    openDeals: number;
    openValue: number;
    totalContacts: number;
    totalCompanies: number;
    recentActivities: Activity[];
    pipelineByStage: { stage: string; count: number; value: number }[];
  }>;

  // Reports Stats
  getReportStats(ownerId?: string): Promise<{
    totalDeals: number;
    totalValue: number;
    wonDeals: number;
    wonValue: number;
    lostDeals: number;
    lostValue: number;
    averageDealSize: number;
    winRate: number;
    pipelineByStage: { stage: string; count: number; value: number }[];
    monthlyPerformance: { month: string; won: number; lost: number; value: number }[];
    activityBreakdown: { type: string; count: number }[];
  }>;
}

export class DatabaseStorage implements IStorage {
  // Companies
  async getCompanies(ownerId?: string): Promise<Company[]> {
    return db.select().from(companies).orderBy(desc(companies.createdAt));
  }

  async getCompany(id: string): Promise<Company | undefined> {
    const [company] = await db.select().from(companies).where(eq(companies.id, id));
    return company;
  }

  async getCompanyByName(name: string): Promise<Company | undefined> {
    const [company] = await db.select().from(companies).where(eq(companies.name, name));
    return company;
  }

  async createCompany(company: InsertCompany): Promise<Company> {
    const [created] = await db.insert(companies).values(company).returning();
    return created;
  }

  async updateCompany(id: string, company: Partial<InsertCompany>): Promise<Company | undefined> {
    const [updated] = await db
      .update(companies)
      .set({ ...company, updatedAt: new Date() })
      .where(eq(companies.id, id))
      .returning();
    return updated;
  }

  async deleteCompany(id: string): Promise<boolean> {
    const result = await db.delete(companies).where(eq(companies.id, id));
    return true;
  }

  // Contacts
  async getContacts(ownerId?: string): Promise<ContactWithCompany[]> {
    const contactList = await db.select().from(contacts).orderBy(desc(contacts.createdAt));
    
    // Fetch companies for contacts
    const companyIds = [...new Set(contactList.filter(c => c.companyId).map(c => c.companyId!))];
    const companiesMap = new Map<string, Company>();
    
    if (companyIds.length > 0) {
      const companyList = await db.select().from(companies).where(inArray(companies.id, companyIds));
      companyList.forEach(c => companiesMap.set(c.id, c));
    }

    return contactList.map(contact => ({
      ...contact,
      company: contact.companyId ? companiesMap.get(contact.companyId) : undefined,
    }));
  }

  async getContact(id: string): Promise<ContactWithCompany | undefined> {
    const [contact] = await db.select().from(contacts).where(eq(contacts.id, id));
    if (!contact) return undefined;

    let company: Company | undefined;
    if (contact.companyId) {
      [company] = await db.select().from(companies).where(eq(companies.id, contact.companyId));
    }

    return { ...contact, company };
  }

  async getContactByEmail(email: string): Promise<Contact | undefined> {
    const [contact] = await db.select().from(contacts).where(eq(contacts.email, email));
    return contact;
  }

  async createContact(contact: InsertContact): Promise<Contact> {
    const [created] = await db.insert(contacts).values(contact).returning();
    return created;
  }

  async updateContact(id: string, contact: Partial<InsertContact>): Promise<Contact | undefined> {
    const [updated] = await db
      .update(contacts)
      .set({ ...contact, updatedAt: new Date() })
      .where(eq(contacts.id, id))
      .returning();
    return updated;
  }

  async deleteContact(id: string): Promise<boolean> {
    await db.delete(contacts).where(eq(contacts.id, id));
    return true;
  }

  // Deals
  async getDeals(ownerId?: string): Promise<DealWithRelations[]> {
    const dealList = await db.select().from(deals).orderBy(desc(deals.createdAt));
    
    // Fetch related companies and contacts
    const companyIds = [...new Set(dealList.filter(d => d.companyId).map(d => d.companyId!))];
    const contactIds = [...new Set(dealList.filter(d => d.contactId).map(d => d.contactId!))];
    
    const companiesMap = new Map<string, Company>();
    const contactsMap = new Map<string, Contact>();

    if (companyIds.length > 0) {
      const companyList = await db.select().from(companies).where(inArray(companies.id, companyIds));
      companyList.forEach(c => companiesMap.set(c.id, c));
    }

    if (contactIds.length > 0) {
      const contactList = await db.select().from(contacts).where(inArray(contacts.id, contactIds));
      contactList.forEach(c => contactsMap.set(c.id, c));
    }

    return dealList.map(deal => ({
      ...deal,
      company: deal.companyId ? companiesMap.get(deal.companyId) : undefined,
      contact: deal.contactId ? contactsMap.get(deal.contactId) : undefined,
    }));
  }

  async getDeal(id: string): Promise<DealWithRelations | undefined> {
    const [deal] = await db.select().from(deals).where(eq(deals.id, id));
    if (!deal) return undefined;

    let company: Company | undefined;
    let contact: Contact | undefined;

    if (deal.companyId) {
      [company] = await db.select().from(companies).where(eq(companies.id, deal.companyId));
    }
    if (deal.contactId) {
      [contact] = await db.select().from(contacts).where(eq(contacts.id, deal.contactId));
    }

    return { ...deal, company, contact };
  }

  async createDeal(deal: InsertDeal): Promise<Deal> {
    const [created] = await db.insert(deals).values(deal).returning();
    return created;
  }

  async updateDeal(id: string, deal: Partial<InsertDeal>): Promise<Deal | undefined> {
    const updateData: any = { ...deal, updatedAt: new Date() };
    
    // Handle stage changes for closed deals
    if (deal.stage === "closed_won" || deal.stage === "closed_lost") {
      updateData.actualCloseDate = new Date();
    }

    const [updated] = await db
      .update(deals)
      .set(updateData)
      .where(eq(deals.id, id))
      .returning();
    return updated;
  }

  async deleteDeal(id: string): Promise<boolean> {
    await db.delete(deals).where(eq(deals.id, id));
    return true;
  }

  // Activities
  async getActivities(ownerId?: string): Promise<ActivityWithRelations[]> {
    const activityList = await db.select().from(activities).orderBy(desc(activities.createdAt));
    
    // Fetch related entities
    const contactIds = [...new Set(activityList.filter(a => a.contactId).map(a => a.contactId!))];
    const dealIds = [...new Set(activityList.filter(a => a.dealId).map(a => a.dealId!))];
    const companyIds = [...new Set(activityList.filter(a => a.companyId).map(a => a.companyId!))];

    const contactsMap = new Map<string, Contact>();
    const dealsMap = new Map<string, Deal>();
    const companiesMap = new Map<string, Company>();

    if (contactIds.length > 0) {
      const contactList = await db.select().from(contacts).where(inArray(contacts.id, contactIds));
      contactList.forEach(c => contactsMap.set(c.id, c));
    }

    if (dealIds.length > 0) {
      const dealList = await db.select().from(deals).where(inArray(deals.id, dealIds));
      dealList.forEach(d => dealsMap.set(d.id, d));
    }

    if (companyIds.length > 0) {
      const companyList = await db.select().from(companies).where(inArray(companies.id, companyIds));
      companyList.forEach(c => companiesMap.set(c.id, c));
    }

    return activityList.map(activity => ({
      ...activity,
      contact: activity.contactId ? contactsMap.get(activity.contactId) : undefined,
      deal: activity.dealId ? dealsMap.get(activity.dealId) : undefined,
      company: activity.companyId ? companiesMap.get(activity.companyId) : undefined,
    }));
  }

  async getActivity(id: string): Promise<ActivityWithRelations | undefined> {
    const [activity] = await db.select().from(activities).where(eq(activities.id, id));
    if (!activity) return undefined;

    let contact: Contact | undefined;
    let deal: Deal | undefined;
    let company: Company | undefined;

    if (activity.contactId) {
      [contact] = await db.select().from(contacts).where(eq(contacts.id, activity.contactId));
    }
    if (activity.dealId) {
      [deal] = await db.select().from(deals).where(eq(deals.id, activity.dealId));
    }
    if (activity.companyId) {
      [company] = await db.select().from(companies).where(eq(companies.id, activity.companyId));
    }

    return { ...activity, contact, deal, company };
  }

  async createActivity(activity: InsertActivity): Promise<Activity> {
    const [created] = await db.insert(activities).values(activity).returning();
    return created;
  }

  async updateActivity(id: string, activity: Partial<InsertActivity>): Promise<Activity | undefined> {
    const [updated] = await db
      .update(activities)
      .set(activity)
      .where(eq(activities.id, id))
      .returning();
    return updated;
  }

  async deleteActivity(id: string): Promise<boolean> {
    await db.delete(activities).where(eq(activities.id, id));
    return true;
  }

  // Team Members
  async getTeamMember(userId: string): Promise<TeamMember | undefined> {
    const [member] = await db.select().from(teamMembers).where(eq(teamMembers.userId, userId));
    return member;
  }

  async createTeamMember(member: InsertTeamMember): Promise<TeamMember> {
    const [created] = await db.insert(teamMembers).values(member).returning();
    return created;
  }

  async getTeamMembers(managerId?: string): Promise<TeamMember[]> {
    if (managerId) {
      return db.select().from(teamMembers).where(eq(teamMembers.managerId, managerId));
    }
    return db.select().from(teamMembers);
  }

  // Search
  async search(query: string, ownerId?: string): Promise<{
    contacts: Contact[];
    companies: Company[];
    deals: Deal[];
  }> {
    const searchPattern = `%${query}%`;

    const contactResults = await db
      .select()
      .from(contacts)
      .where(
        or(
          like(contacts.firstName, searchPattern),
          like(contacts.lastName, searchPattern),
          like(contacts.email, searchPattern),
          like(contacts.phone, searchPattern)
        )
      )
      .limit(10);

    const companyResults = await db
      .select()
      .from(companies)
      .where(
        or(
          like(companies.name, searchPattern),
          like(companies.industry, searchPattern),
          like(companies.city, searchPattern)
        )
      )
      .limit(10);

    const dealResults = await db
      .select()
      .from(deals)
      .where(
        or(
          like(deals.title, searchPattern),
          like(deals.description, searchPattern)
        )
      )
      .limit(10);

    return {
      contacts: contactResults,
      companies: companyResults,
      deals: dealResults,
    };
  }

  // Dashboard Stats
  async getDashboardStats(ownerId?: string) {
    const allDeals = await db.select().from(deals);
    const allContacts = await db.select().from(contacts);
    const allCompanies = await db.select().from(companies);
    const recentActivities = await db
      .select()
      .from(activities)
      .orderBy(desc(activities.createdAt))
      .limit(5);

    const wonDeals = allDeals.filter(d => d.stage === "closed_won");
    const openDeals = allDeals.filter(d => !["closed_won", "closed_lost"].includes(d.stage));

    const totalValue = allDeals.reduce((sum, d) => sum + parseFloat(d.value || "0"), 0);
    const wonValue = wonDeals.reduce((sum, d) => sum + parseFloat(d.value || "0"), 0);
    const openValue = openDeals.reduce((sum, d) => sum + parseFloat(d.value || "0"), 0);

    // Group by stage
    const stageGroups = new Map<string, { count: number; value: number }>();
    allDeals.forEach(deal => {
      const existing = stageGroups.get(deal.stage) || { count: 0, value: 0 };
      stageGroups.set(deal.stage, {
        count: existing.count + 1,
        value: existing.value + parseFloat(deal.value || "0"),
      });
    });

    const pipelineByStage = Array.from(stageGroups.entries()).map(([stage, data]) => ({
      stage,
      count: data.count,
      value: data.value,
    }));

    return {
      totalDeals: allDeals.length,
      totalValue,
      wonDeals: wonDeals.length,
      wonValue,
      openDeals: openDeals.length,
      openValue,
      totalContacts: allContacts.length,
      totalCompanies: allCompanies.length,
      recentActivities,
      pipelineByStage,
    };
  }

  // Reports Stats
  async getReportStats(ownerId?: string) {
    const allDeals = await db.select().from(deals);
    const allActivities = await db.select().from(activities);

    const wonDeals = allDeals.filter(d => d.stage === "closed_won");
    const lostDeals = allDeals.filter(d => d.stage === "closed_lost");
    const closedDeals = [...wonDeals, ...lostDeals];

    const totalValue = allDeals.reduce((sum, d) => sum + parseFloat(d.value || "0"), 0);
    const wonValue = wonDeals.reduce((sum, d) => sum + parseFloat(d.value || "0"), 0);
    const lostValue = lostDeals.reduce((sum, d) => sum + parseFloat(d.value || "0"), 0);

    const winRate = closedDeals.length > 0
      ? Math.round((wonDeals.length / closedDeals.length) * 100)
      : 0;

    const averageDealSize = closedDeals.length > 0
      ? (wonValue + lostValue) / closedDeals.length
      : 0;

    // Pipeline by stage
    const stageGroups = new Map<string, { count: number; value: number }>();
    allDeals.forEach(deal => {
      const existing = stageGroups.get(deal.stage) || { count: 0, value: 0 };
      stageGroups.set(deal.stage, {
        count: existing.count + 1,
        value: existing.value + parseFloat(deal.value || "0"),
      });
    });

    const pipelineByStage = Array.from(stageGroups.entries()).map(([stage, data]) => ({
      stage,
      count: data.count,
      value: data.value,
    }));

    // Activity breakdown
    const activityGroups = new Map<string, number>();
    allActivities.forEach(activity => {
      const count = activityGroups.get(activity.type) || 0;
      activityGroups.set(activity.type, count + 1);
    });

    const activityBreakdown = Array.from(activityGroups.entries()).map(([type, count]) => ({
      type,
      count,
    }));

    return {
      totalDeals: allDeals.length,
      totalValue,
      wonDeals: wonDeals.length,
      wonValue,
      lostDeals: lostDeals.length,
      lostValue,
      averageDealSize,
      winRate,
      pipelineByStage,
      monthlyPerformance: [],
      activityBreakdown,
    };
  }
}

export const storage = new DatabaseStorage();
