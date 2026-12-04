"use client";

import { useState } from "react";
import { Check, ChevronsUpDown, Plus, X } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

// Free-text field with suggestions: pick one of `suggestions` or type a new
// value. readOnly falls back to a plain read-only input.
export default function SuggestionCombobox({
  value,
  onChange,
  suggestions,
  placeholder,
  ariaLabel,
  readOnly,
}: {
  value: string;
  onChange: (next: string) => void;
  suggestions: string[];
  placeholder?: string;
  ariaLabel: string;
  readOnly?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  if (readOnly) {
    return (
      <Input
        aria-label={ariaLabel}
        placeholder={placeholder}
        value={value}
        readOnly
      />
    );
  }

  const typed = search.trim();
  const isNew = typed.length > 0 && !suggestions.includes(typed);

  const choose = (next: string) => {
    onChange(next);
    setSearch("");
    setOpen(false);
  };

  return (
    // modal: it opens inside a dialog, which would block scrolling the list.
    <Popover
      modal
      open={open}
      onOpenChange={(next) => {
        // Leaving the field keeps what was typed, like a plain input.
        if (!next && typed) choose(typed);
        else setOpen(next);
      }}
    >
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-label={ariaLabel}
          className="w-full justify-between font-normal shadow-none"
        >
          <span className={cn("truncate", !value && "text-muted-foreground")}>
            {value || placeholder}
          </span>
          <ChevronsUpDown className="size-3.5 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[var(--radix-popover-trigger-width)] p-0"
        align="start"
        onEscapeKeyDown={(e) => {
          e.preventDefault();
          setSearch("");
          setOpen(false);
        }}
      >
        <Command>
          <CommandInput
            placeholder="Search or type a new value…"
            className="h-9"
            value={search}
            onValueChange={setSearch}
          />
          <CommandList>
            <CommandEmpty>No values used yet.</CommandEmpty>
            {isNew && (
              <CommandGroup>
                {/* Its value is the typed text so cmdk never filters it out. */}
                <CommandItem value={typed} onSelect={() => choose(typed)}>
                  <Plus className="size-3.5" />
                  Use &quot;{typed}&quot;
                </CommandItem>
              </CommandGroup>
            )}
            {suggestions.length > 0 && (
              <CommandGroup heading="Used before">
                {suggestions.map((suggestion) => (
                  <CommandItem
                    key={suggestion}
                    value={suggestion}
                    onSelect={() => choose(suggestion)}
                  >
                    <Check
                      className={cn(
                        "size-3.5",
                        value === suggestion ? "opacity-100" : "opacity-0"
                      )}
                    />
                    <span className="truncate">{suggestion}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            {value && (
              <CommandGroup>
                <CommandItem value="__clear__" onSelect={() => choose("")}>
                  <X className="size-3.5" />
                  Clear
                </CommandItem>
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
