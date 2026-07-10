"use client";

import { useDebounce } from "@/hooks/use-debounce";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { useState } from "react";

interface SearchItem {
  id: string;
  label: string;
  description?: string;
  category?: string;
  onSelect: () => void;
}

interface SearchCommandProps {
  items: SearchItem[];
  placeholder?: string;
  className?: string;
}

export function SearchCommand({ items, placeholder = "Search...", className }: SearchCommandProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 200);

  const filtered = items.filter((item) =>
    item.label.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
    item.description?.toLowerCase().includes(debouncedQuery.toLowerCase())
  );

  const grouped = filtered.reduce<Record<string, SearchItem[]>>((acc, item) => {
    const category = item.category ?? "General";
    if (!acc[category]) acc[category] = [];
    acc[category]!.push(item);
    return acc;
  }, {});

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className={className}>
          <Search className="mr-2 h-4 w-4" />
          {placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[300px] p-0" align="start">
        <Command>
          <CommandInput placeholder={placeholder} value={query} onValueChange={setQuery} />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            {Object.entries(grouped).map(([category, categoryItems]) => (
              <CommandGroup key={category} heading={category}>
                {categoryItems.map((item) => (
                  <CommandItem
                    key={item.id}
                    onSelect={() => {
                      item.onSelect();
                      setOpen(false);
                    }}
                  >
                    <div>
                      <p className="text-sm">{item.label}</p>
                      {item.description && (
                        <p className="text-xs text-muted-foreground">{item.description}</p>
                      )}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
