import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Upload, FileText, Users, Building2, Target, CheckCircle2, AlertCircle, XCircle } from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

type ImportType = "contacts" | "companies" | "deals";

interface ImportResult {
  success: boolean;
  imported: number;
  failed: number;
  errors: string[];
}

export default function Import() {
  const [selectedType, setSelectedType] = useState<ImportType>("contacts");
  const [file, setFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const { toast } = useToast();

  const importData = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await fetch(`/api/import/${selectedType}`, {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error("Import failed");
      }
      return response.json();
    },
    onSuccess: (data: ImportResult) => {
      setResult(data);
      setFile(null);
      queryClient.invalidateQueries({ queryKey: [`/api/${selectedType}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({ title: `Imported ${data.imported} ${selectedType}` });
    },
    onError: () => {
      toast({ title: "Import failed", variant: "destructive" });
    },
    onSettled: () => {
      setImporting(false);
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type !== "text/csv" && !selectedFile.name.endsWith(".csv")) {
        toast({ title: "Please select a CSV file", variant: "destructive" });
        return;
      }
      setFile(selectedFile);
      setResult(null);
    }
  };

  const handleImport = () => {
    if (!file) return;
    setImporting(true);
    const formData = new FormData();
    formData.append("file", file);
    importData.mutate(formData);
  };

  const getTypeInfo = (type: ImportType) => {
    switch (type) {
      case "contacts":
        return {
          icon: Users,
          label: "Contacts",
          description: "Import contacts with name, email, phone, and company.",
          columns: "firstName, lastName, email, phone, jobTitle, companyName",
        };
      case "companies":
        return {
          icon: Building2,
          label: "Companies",
          description: "Import company information including industry and location.",
          columns: "name, industry, website, phone, address, city, state, country",
        };
      case "deals":
        return {
          icon: Target,
          label: "Deals",
          description: "Import deals with value, stage, and associated contacts.",
          columns: "title, value, stage, probability, expectedCloseDate, companyName, contactEmail",
        };
    }
  };

  const typeInfo = getTypeInfo(selectedType);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-page-title">Import Data</h1>
        <p className="text-muted-foreground">
          Import contacts, companies, and deals from CSV files
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Import Configuration */}
        <Card>
          <CardHeader>
            <CardTitle>Import Settings</CardTitle>
            <CardDescription>Select what you want to import and upload a CSV file</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Data Type</label>
              <Select
                value={selectedType}
                onValueChange={(value: ImportType) => setSelectedType(value)}
              >
                <SelectTrigger data-testid="select-import-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="contacts">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Contacts
                    </div>
                  </SelectItem>
                  <SelectItem value="companies">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4" />
                      Companies
                    </div>
                  </SelectItem>
                  <SelectItem value="deals">
                    <div className="flex items-center gap-2">
                      <Target className="h-4 w-4" />
                      Deals
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">CSV File</label>
              <div
                className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                  file ? "border-primary bg-primary/5" : "border-muted-foreground/25"
                }`}
              >
                <input
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleFileChange}
                  className="hidden"
                  id="csv-upload"
                  data-testid="input-file-upload"
                />
                <label
                  htmlFor="csv-upload"
                  className="cursor-pointer flex flex-col items-center gap-3"
                >
                  {file ? (
                    <>
                      <FileText className="h-10 w-10 text-primary" />
                      <div>
                        <p className="font-medium">{file.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {(file.size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <Upload className="h-10 w-10 text-muted-foreground" />
                      <div>
                        <p className="font-medium">Click to upload</p>
                        <p className="text-sm text-muted-foreground">CSV files only</p>
                      </div>
                    </>
                  )}
                </label>
              </div>
            </div>

            <Button
              onClick={handleImport}
              disabled={!file || importing}
              className="w-full"
              data-testid="button-start-import"
            >
              {importing ? (
                <>
                  <Upload className="h-4 w-4 mr-2 animate-spin" />
                  Importing...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Start Import
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Instructions and Results */}
        <div className="space-y-6">
          {/* Format Instructions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <typeInfo.icon className="h-5 w-5" />
                {typeInfo.label} Format
              </CardTitle>
              <CardDescription>{typeInfo.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium mb-2">Required columns:</p>
                  <div className="flex flex-wrap gap-2">
                    {typeInfo.columns.split(", ").map((col) => (
                      <Badge key={col} variant="secondary">
                        {col}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">
                  <p>Make sure your CSV file:</p>
                  <ul className="list-disc list-inside mt-1 space-y-1">
                    <li>Has a header row with column names</li>
                    <li>Uses comma (,) as the delimiter</li>
                    <li>Is encoded in UTF-8</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Import Results */}
          {result && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {result.success ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-yellow-500" />
                  )}
                  Import Results
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-green-500/10">
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                    <div>
                      <p className="text-2xl font-bold text-green-600">{result.imported}</p>
                      <p className="text-sm text-muted-foreground">Imported</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-red-500/10">
                    <XCircle className="h-5 w-5 text-red-500" />
                    <div>
                      <p className="text-2xl font-bold text-red-600">{result.failed}</p>
                      <p className="text-sm text-muted-foreground">Failed</p>
                    </div>
                  </div>
                </div>

                {result.errors.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-2">Errors:</p>
                    <div className="max-h-32 overflow-y-auto space-y-1 text-sm text-muted-foreground">
                      {result.errors.slice(0, 5).map((error, i) => (
                        <p key={i} className="text-red-600">
                          {error}
                        </p>
                      ))}
                      {result.errors.length > 5 && (
                        <p>...and {result.errors.length - 5} more errors</p>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
