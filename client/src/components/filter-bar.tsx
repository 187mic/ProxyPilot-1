import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Filter, X } from "lucide-react";
import { ProxyType, AnonymityLevel } from "@shared/schema";

interface FilterBarProps {
  selectedTypes: ProxyType[];
  onTypesChange: (types: ProxyType[]) => void;
  selectedAnonymity: AnonymityLevel[];
  onAnonymityChange: (levels: AnonymityLevel[]) => void;
  selectedCountries: string[];
  onCountriesChange: (countries: string[]) => void;
  availableCountries: string[];
  onClearFilters: () => void;
  hasActiveFilters: boolean;
}

const PROXY_TYPES: ProxyType[] = ["HTTP", "HTTPS", "SOCKS4", "SOCKS5"];
const ANONYMITY_LEVELS: AnonymityLevel[] = ["Elite", "Anonymous", "Transparent", "Unknown"];

export function FilterBar({
  selectedTypes,
  onTypesChange,
  selectedAnonymity,
  onAnonymityChange,
  selectedCountries,
  onCountriesChange,
  availableCountries,
  hasActiveFilters,
  onClearFilters,
}: FilterBarProps) {
  const toggleType = (type: ProxyType) => {
    if (selectedTypes.includes(type)) {
      onTypesChange(selectedTypes.filter(t => t !== type));
    } else {
      onTypesChange([...selectedTypes, type]);
    }
  };

  const toggleAnonymity = (level: AnonymityLevel) => {
    if (selectedAnonymity.includes(level)) {
      onAnonymityChange(selectedAnonymity.filter(a => a !== level));
    } else {
      onAnonymityChange([...selectedAnonymity, level]);
    }
  };

  const toggleCountry = (country: string) => {
    if (selectedCountries.includes(country)) {
      onCountriesChange(selectedCountries.filter(c => c !== country));
    } else {
      onCountriesChange([...selectedCountries, country]);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">Filters</span>
        </div>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            className="h-8"
            data-testid="button-clear-filters"
          >
            <X className="h-4 w-4 mr-1" />
            Clear Filters
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2 block">
            Proxy Type
          </label>
          <div className="flex flex-wrap gap-2">
            {PROXY_TYPES.map((type) => (
              <Badge
                key={type}
                variant={selectedTypes.includes(type) ? "default" : "outline"}
                className="cursor-pointer hover-elevate active-elevate-2 transition-all"
                onClick={() => toggleType(type)}
                data-testid={`filter-type-${type.toLowerCase()}`}
              >
                {type}
              </Badge>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2 block">
            Anonymity Level
          </label>
          <div className="flex flex-wrap gap-2">
            {ANONYMITY_LEVELS.map((level) => (
              <Badge
                key={level}
                variant={selectedAnonymity.includes(level) ? "default" : "outline"}
                className="cursor-pointer hover-elevate active-elevate-2 transition-all"
                onClick={() => toggleAnonymity(level)}
                data-testid={`filter-anonymity-${level.toLowerCase()}`}
              >
                {level}
              </Badge>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2 block">
            Country
          </label>
          {availableCountries.length > 0 ? (
            <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto">
              {availableCountries.slice(0, 20).map((country) => (
                <Badge
                  key={country}
                  variant={selectedCountries.includes(country) ? "default" : "outline"}
                  className="cursor-pointer hover-elevate active-elevate-2 transition-all"
                  onClick={() => toggleCountry(country)}
                  data-testid={`filter-country-${country.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {country}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No countries available</p>
          )}
        </div>
      </div>
    </div>
  );
}
