"use client";

import { LoaderCircle, Search, X } from "lucide-react";

export default function SearchBar({ queryInput, loading, isDebouncing, inputRef, title, placeholder, onInputChange, onClear, onSearch }) {
  const isActive = queryInput.trim().length > 0 || isDebouncing;

  return (
    <header className="mb-6">
      <form onSubmit={onSearch} className={`group relative flex min-h-12 items-center rounded-[10px] border bg-surface px-4 transition-colors duration-150 ${isActive ? "border-accent" : "border-[--color-border] focus-within:border-accent"}`}>
        {loading ? <LoaderCircle size={16} strokeWidth={1.5} className="shrink-0 animate-spin text-accent" aria-hidden="true" /> : <Search size={16} strokeWidth={1.5} className={`shrink-0 transition-colors duration-150 ${isActive ? "text-accent" : "text-muted"}`} aria-hidden="true" />}
        <input
          ref={inputRef}
          type="search"
          value={queryInput}
          onChange={(event) => onInputChange(event.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          aria-label={placeholder}
          className="min-w-0 flex-1 bg-transparent px-3 text-sm text-text outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none"
        />
        {queryInput && (
          <button type="button" onClick={onClear} aria-label={title} className="flex min-h-10 min-w-10 items-center justify-center rounded-[10px] text-muted transition-colors duration-150 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
            <X size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>
        )}
      </form>
    </header>
  );
}
