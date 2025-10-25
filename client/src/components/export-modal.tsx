import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Download } from "lucide-react";

interface ExportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onExport: (format: "txt" | "json" | "csv", workingOnly: boolean, includeMetadata: boolean) => void;
  isExporting?: boolean;
}

export function ExportModal({ open, onOpenChange, onExport, isExporting }: ExportModalProps) {
  const [format, setFormat] = useState<"txt" | "json" | "csv">("txt");
  const [workingOnly, setWorkingOnly] = useState(true);
  const [includeMetadata, setIncludeMetadata] = useState(false);

  const handleExport = () => {
    onExport(format, workingOnly, includeMetadata);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Export Proxies</DialogTitle>
          <DialogDescription>
            Choose your export format and options
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-3">
            <Label className="text-sm font-medium">Format</Label>
            <RadioGroup value={format} onValueChange={(v) => setFormat(v as typeof format)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="txt" id="txt" data-testid="radio-format-txt" />
                <Label htmlFor="txt" className="font-normal cursor-pointer">
                  Text (.txt) - One proxy per line
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="json" id="json" data-testid="radio-format-json" />
                <Label htmlFor="json" className="font-normal cursor-pointer">
                  JSON (.json) - Structured data
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="csv" id="csv" data-testid="radio-format-csv" />
                <Label htmlFor="csv" className="font-normal cursor-pointer">
                  CSV (.csv) - Spreadsheet format
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-3">
            <Label className="text-sm font-medium">Options</Label>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="working"
                  checked={workingOnly}
                  onCheckedChange={(checked) => setWorkingOnly(checked as boolean)}
                  data-testid="checkbox-working-only"
                />
                <Label htmlFor="working" className="font-normal cursor-pointer">
                  Export working proxies only
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="metadata"
                  checked={includeMetadata}
                  onCheckedChange={(checked) => setIncludeMetadata(checked as boolean)}
                  data-testid="checkbox-include-metadata"
                />
                <Label htmlFor="metadata" className="font-normal cursor-pointer">
                  Include metadata (country, speed, anonymity)
                </Label>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isExporting}
            data-testid="button-cancel-export"
          >
            Cancel
          </Button>
          <Button
            onClick={handleExport}
            disabled={isExporting}
            data-testid="button-export"
          >
            <Download className="h-4 w-4 mr-2" />
            {isExporting ? "Exporting..." : "Export"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
