import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Search as SearchIcon,
  Users,
  Building2,
  Target,
  Mail,
  Phone,
  DollarSign,
  AlertCircle,
} from "lucide-react";
import type { Contact, Company, Deal } from "@shared/schema";

interface SearchResults {
  contacts: Contact[];
  companies: Company[];
  deals: Deal[];
}

export default function Search() {
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const { data: results, isLoading } = useQuery<SearchResults>({
    queryKey: ["/api/search", query],
    queryFn: async () => {
      const response = await fetch(`/api/search?query=${encodeURIComponent(query)}`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Search failed");
      return response.json();
    },
    enabled: query.length >= 2,
  });

  const formatCurrency = (value: string | number) => {
    const num = typeof value === "string" ? parseFloat(value) : value;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(num);
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName[0] || ""}${lastName[0] || ""}`.toUpperCase();
  };

  const stageLabels: Record<string, string> = {
    lead: "Lead",
    qualified: "Qualified",
    proposal: "Proposal",
    negotiation: "Negotiation",
    closed_won: "Won",
    closed_lost: "Lost",
  };

  const displayResults = results || { contacts: [], companies: [], deals: [] };
  const totalResults =
    displayResults.contacts.length +
    displayResults.companies.length +
    displayResults.deals.length;

  const filteredContacts =
    activeTab === "all" || activeTab === "contacts" ? displayResults.contacts : [];
  const filteredCompanies =
    activeTab === "all" || activeTab === "companies" ? displayResults.companies : [];
  const filteredDeals =
    activeTab === "all" || activeTab === "deals" ? displayResults.deals : [];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-page-title">Search</h1>
        <p className="text-muted-foreground">
          Find contacts, companies, and deals across your CRM
        </p>
      </div>

      {/* Search Input */}
      <div className="relative max-w-xl">
        <SearchIcon className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search contacts, companies, deals..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10 h-12 text-lg"
          data-testid="input-global-search"
        />
      </div>

      {query.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <SearchIcon className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Start searching</h3>
            <p className="text-muted-foreground text-center max-w-sm">
              Type at least 2 characters to search across contacts, companies, and deals.
            </p>
          </CardContent>
        </Card>
      ) : query.length === 1 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <SearchIcon className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Keep typing...</h3>
            <p className="text-muted-foreground text-center max-w-sm">
              Enter at least 2 characters to see results.
            </p>
          </CardContent>
        </Card>
      ) : isLoading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : totalResults === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No results found</h3>
            <p className="text-muted-foreground text-center max-w-sm">
              No matches for "{query}". Try a different search term.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Results Summary */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>{totalResults} results found</span>
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="all" data-testid="tab-all">
                All ({totalResults})
              </TabsTrigger>
              <TabsTrigger value="contacts" data-testid="tab-contacts">
                <Users className="h-4 w-4 mr-1" />
                Contacts ({displayResults.contacts.length})
              </TabsTrigger>
              <TabsTrigger value="companies" data-testid="tab-companies">
                <Building2 className="h-4 w-4 mr-1" />
                Companies ({displayResults.companies.length})
              </TabsTrigger>
              <TabsTrigger value="deals" data-testid="tab-deals">
                <Target className="h-4 w-4 mr-1" />
                Deals ({displayResults.deals.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="space-y-4 mt-4">
              {/* Contacts Results */}
              {filteredContacts.length > 0 && (
                <div className="space-y-2">
                  {activeTab === "all" && (
                    <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Contacts
                    </h3>
                  )}
                  {filteredContacts.map((contact) => (
                    <Card
                      key={contact.id}
                      className="hover-elevate cursor-pointer"
                      data-testid={`result-contact-${contact.id}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                          <Avatar className="h-10 w-10">
                            <AvatarFallback className="bg-primary/10 text-primary text-sm">
                              {getInitials(contact.firstName, contact.lastName)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium">
                              {contact.firstName} {contact.lastName}
                            </p>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              {contact.email && (
                                <span className="flex items-center gap-1 truncate">
                                  <Mail className="h-3 w-3" />
                                  {contact.email}
                                </span>
                              )}
                              {contact.phone && (
                                <span className="flex items-center gap-1">
                                  <Phone className="h-3 w-3" />
                                  {contact.phone}
                                </span>
                              )}
                            </div>
                          </div>
                          {contact.jobTitle && (
                            <Badge variant="secondary">{contact.jobTitle}</Badge>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {/* Companies Results */}
              {filteredCompanies.length > 0 && (
                <div className="space-y-2">
                  {activeTab === "all" && (
                    <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2 mt-4">
                      <Building2 className="h-4 w-4" />
                      Companies
                    </h3>
                  )}
                  {filteredCompanies.map((company) => (
                    <Card
                      key={company.id}
                      className="hover-elevate cursor-pointer"
                      data-testid={`result-company-${company.id}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                            <Building2 className="h-5 w-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium">{company.name}</p>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              {company.industry && <span>{company.industry}</span>}
                              {company.city && <span>{company.city}</span>}
                            </div>
                          </div>
                          {company.employeeCount && (
                            <Badge variant="secondary">
                              {company.employeeCount.toLocaleString()} employees
                            </Badge>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {/* Deals Results */}
              {filteredDeals.length > 0 && (
                <div className="space-y-2">
                  {activeTab === "all" && (
                    <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2 mt-4">
                      <Target className="h-4 w-4" />
                      Deals
                    </h3>
                  )}
                  {filteredDeals.map((deal) => (
                    <Card
                      key={deal.id}
                      className="hover-elevate cursor-pointer"
                      data-testid={`result-deal-${deal.id}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                            <Target className="h-5 w-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium">{deal.title}</p>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <DollarSign className="h-3 w-3" />
                                {formatCurrency(deal.value)}
                              </span>
                            </div>
                          </div>
                          <Badge variant="secondary">
                            {stageLabels[deal.stage] || deal.stage}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
}
