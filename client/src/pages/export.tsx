import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Download, Users, Building2, Target, Activity, FileText, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type ExportType = "contacts" | "companies" | "deals" | "activities";

interface ExportOption {
  id: ExportType;
  label: string;
  icon: typeof Users;
  description: string;
  fields: string[];
}

const exportOptions: ExportOption[] = [
  {
    id: "contacts",
    label: "Contacts",
    icon: Users,
    description: "Export all contact information",
    fields: ["firstName", "lastName", "email", "phone", "jobTitle", "company"],
  },
  {
    id: "companies",
    label: "Companies",
    icon: Building2,
    description: "Export company data",
    fields: ["name", "industry", "website", "phone", "address", "city", "state", "country", "employeeCount"],
  },
  {
    id: "deals",
    label: "Deals",
    icon: Target,
    description: "Export deal pipeline data",
    fields: ["title", "value", "stage", "probability", "expectedCloseDate", "company", "contact"],
  },
  {
    id: "activities",
    label: "Activities",
    icon: Activity,
    description: "Export activity log",
    fields: ["type", "subject", "description", "contact", "deal", "createdAt"],
  },
];

export default function Export() {
  const [selectedType, setSelectedType] = useState<ExportType>("contacts");
  const [selectedFields, setSelectedFields] = useState<string[]>(() => 
    exportOptions.find((opt) => opt.id === "contacts")!.fields
  );
  const [exporting, setExporting] = useState(false);
  const [lastExport, setLastExport] = useState<{ type: string; count: number } | null>(null);
  const { toast } = useToast();

  const currentOption = exportOptions.find((opt) => opt.id === selectedType)!;

  const handleTypeChange = (type: ExportType) => {
    setSelectedType(type);
    setSelectedFields(exportOptions.find((opt) => opt.id === type)!.fields);
  };

  const toggleField = (field: string) => {
    if (selectedFields.includes(field)) {
      setSelectedFields(selectedFields.filter((f) => f !== field));
    } else {
      setSelectedFields([...selectedFields, field]);
    }
  };

  const selectAllFields = () => {
    setSelectedFields([...currentOption.fields]);
  };

  const deselectAllFields = () => {
    setSelectedFields([]);
  };

  const handleExport = async () => {
    if (selectedFields.length === 0) {
      toast({ title: "Please select at least one field", variant: "destructive" });
      return;
    }

    setExporting(true);
    try {
      const response = await fetch(
        `/api/export/${selectedType}?fields=${selectedFields.join(",")}`,
        { credentials: "include" }
      );

      if (!response.ok) {
        throw new Error("Export failed");
      }

      const data = await response.json();
      
      // Create and download CSV
      const blob = new Blob([data.csv], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${selectedType}_export_${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      setLastExport({ type: selectedType, count: data.count });
      toast({ title: `Exported ${data.count} ${selectedType}` });
    } catch (error) {
      toast({ title: "Export failed", variant: "destructive" });
    } finally {
      setExporting(false);
    }
  };

  // Initialize fields on first render
  if (selectedFields.length === 0 && currentOption) {
    setSelectedFields([...currentOption.fields]);
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-page-title">Export Data</h1>
        <p className="text-muted-foreground">
          Download your CRM data as CSV files
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Export Configuration */}
        <Card>
          <CardHeader>
            <CardTitle>Export Settings</CardTitle>
            <CardDescription>Choose what data to export</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Data Type</label>
              <Select
                value={selectedType}
                onValueChange={(value: ExportType) => handleTypeChange(value)}
              >
                <SelectTrigger data-testid="select-export-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {exportOptions.map((option) => (
                    <SelectItem key={option.id} value={option.id}>
                      <div className="flex items-center gap-2">
                        <option.icon className="h-4 w-4" />
                        {option.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Fields to Export</label>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={selectAllFields}>
                    Select All
                  </Button>
                  <Button variant="ghost" size="sm" onClick={deselectAllFields}>
                    Clear
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {currentOption.fields.map((field) => (
                  <label
                    key={field}
                    className="flex items-center gap-2 p-2 rounded-md hover:bg-muted/50 cursor-pointer"
                  >
                    <Checkbox
                      checked={selectedFields.includes(field)}
                      onCheckedChange={() => toggleField(field)}
                      data-testid={`checkbox-field-${field}`}
                    />
                    <span className="text-sm">{field}</span>
                  </label>
                ))}
              </div>
            </div>

            <Button
              onClick={handleExport}
              disabled={exporting || selectedFields.length === 0}
              className="w-full"
              data-testid="button-start-export"
            >
              {exporting ? (
                <>
                  <Download className="h-4 w-4 mr-2 animate-bounce" />
                  Exporting...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" />
                  Export {currentOption.label}
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Export Info */}
        <div className="space-y-6">
          {/* Data Type Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <currentOption.icon className="h-5 w-5" />
                {currentOption.label}
              </CardTitle>
              <CardDescription>{currentOption.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium mb-2">Available fields:</p>
                  <div className="flex flex-wrap gap-2">
                    {currentOption.fields.map((field) => (
                      <Badge
                        key={field}
                        variant={selectedFields.includes(field) ? "default" : "secondary"}
                      >
                        {field}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">
                  <p>Export format:</p>
                  <ul className="list-disc list-inside mt-1 space-y-1">
                    <li>CSV (Comma Separated Values)</li>
                    <li>UTF-8 encoded</li>
                    <li>Compatible with Excel, Google Sheets, etc.</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Last Export Result */}
          {lastExport && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                  Last Export
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <FileText className="h-10 w-10 text-muted-foreground" />
                  <div>
                    <p className="font-medium">
                      {lastExport.count} {lastExport.type} exported
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Downloaded to your device
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Export History Card */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Export</CardTitle>
              <CardDescription>Export all data at once</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {exportOptions.map((option) => (
                <Button
                  key={option.id}
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => {
                    handleTypeChange(option.id);
                  }}
                  data-testid={`button-quick-export-${option.id}`}
                >
                  <option.icon className="h-4 w-4 mr-2" />
                  {option.label}
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
