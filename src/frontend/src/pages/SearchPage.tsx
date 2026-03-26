import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Download, File, Search, SlidersHorizontal } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { Material } from "../backend.d";
import { useGetAllSubjects, useSearchMaterials } from "../hooks/useQueries";
import { getBlobUrl } from "../utils/storage";

const TYPE_LABELS: Record<string, string> = {
  notes: "Notes",
  documents: "Documents",
  questionPapers: "Q. Papers",
  assignments: "Assignments",
};

const TYPE_COLORS: Record<string, string> = {
  notes: "oklch(0.62 0.19 250)",
  documents: "oklch(0.60 0.18 163)",
  questionPapers: "oklch(0.65 0.20 35)",
  assignments: "oklch(0.58 0.22 300)",
};

const SKELS = ["a", "b", "c", "d"];

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { data: allSubjects } = useGetAllSubjects();
  const { data: results, isFetching } = useSearchMaterials(debouncedQuery);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  const subjectMap = Object.fromEntries(
    (allSubjects ?? []).map((s) => [s.id, s.name]),
  );

  const filtered = (results ?? []).filter(
    (m) => !activeFilter || m.materialType === activeFilter,
  );

  const handleDownload = async (material: Material) => {
    try {
      const url = await getBlobUrl(material.blobId);
      window.open(url, "_blank");
    } catch {
      toast.error("Could not open file");
    }
  };

  return (
    <main
      className="flex-1 pb-24 overflow-y-auto px-5 pt-4"
      data-ocid="search.page"
    >
      <div className="relative mb-4">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
          style={{ color: "oklch(0.60 0.03 220)" }}
        />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search subjects, notes, docs..."
          className="pl-9 h-11 bg-input border-border text-foreground"
          autoFocus
          data-ocid="search.search_input"
        />
      </div>

      {/* Filter chips */}
      <div
        className="flex gap-2 mb-4 overflow-x-auto pb-1"
        data-ocid="search.tab"
      >
        <button
          type="button"
          onClick={() => setActiveFilter(null)}
          className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
          style={{
            background:
              activeFilter === null
                ? "oklch(0.62 0.19 250)"
                : "oklch(0.15 0.05 240)",
            border: "1px solid oklch(0.22 0.055 240)",
            color: activeFilter === null ? "white" : "oklch(0.73 0.03 220)",
          }}
        >
          All
        </button>
        {Object.entries(TYPE_LABELS).map(([key, label]) => (
          <button
            type="button"
            key={key}
            onClick={() => setActiveFilter(activeFilter === key ? null : key)}
            className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
            style={{
              background:
                activeFilter === key
                  ? TYPE_COLORS[key]
                  : "oklch(0.15 0.05 240)",
              border: `1px solid ${activeFilter === key ? TYPE_COLORS[key] : "oklch(0.22 0.055 240)"}`,
              color: activeFilter === key ? "white" : "oklch(0.73 0.03 220)",
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {!debouncedQuery ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-16 gap-3"
            data-ocid="search.empty_state"
          >
            <Search
              className="w-10 h-10"
              style={{ color: "oklch(0.40 0.04 240)" }}
            />
            <p className="text-sm font-medium text-white">Start searching</p>
            <p className="text-xs" style={{ color: "oklch(0.60 0.03 220)" }}>
              Type to search across all materials
            </p>
          </motion.div>
        ) : isFetching ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col gap-3"
            data-ocid="search.loading_state"
          >
            {SKELS.map((k) => (
              <Skeleton key={k} className="h-20 rounded-xl" />
            ))}
          </motion.div>
        ) : filtered.length > 0 ? (
          <motion.div
            key="results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col gap-3"
            data-ocid="search.list"
          >
            {filtered.map((m, idx) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04 * idx }}
                className="rounded-xl p-4 flex items-start gap-3"
                style={{
                  background: "oklch(0.13 0.045 240)",
                  border: "1px solid oklch(0.22 0.055 240)",
                }}
                data-ocid={`search.item.${idx + 1}`}
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{
                    background: `${TYPE_COLORS[m.materialType] ?? "oklch(0.62 0.19 250)"}20`,
                  }}
                >
                  <File
                    className="w-4 h-4"
                    style={{
                      color:
                        TYPE_COLORS[m.materialType] ?? "oklch(0.62 0.19 250)",
                    }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">
                    {m.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className="px-2 py-0.5 rounded-full"
                      style={{
                        background: `${TYPE_COLORS[m.materialType] ?? "oklch(0.62 0.19 250)"}20`,
                        color:
                          TYPE_COLORS[m.materialType] ?? "oklch(0.62 0.19 250)",
                        fontSize: "10px",
                      }}
                    >
                      {TYPE_LABELS[m.materialType] ?? m.materialType}
                    </span>
                    {subjectMap[m.subjectId] && (
                      <span
                        className="text-xs truncate"
                        style={{ color: "oklch(0.60 0.03 220)" }}
                      >
                        {subjectMap[m.subjectId]}
                      </span>
                    )}
                  </div>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => handleDownload(m)}
                  className="w-8 h-8 flex-shrink-0"
                  style={{ color: "oklch(0.62 0.19 250)" }}
                  data-ocid="search.button"
                >
                  <Download className="w-4 h-4" />
                </Button>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="no-results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-16 gap-3"
            data-ocid="search.empty_state"
          >
            <SlidersHorizontal
              className="w-10 h-10"
              style={{ color: "oklch(0.40 0.04 240)" }}
            />
            <p className="text-sm font-medium text-white">No results found</p>
            <p className="text-xs" style={{ color: "oklch(0.60 0.03 220)" }}>
              Try a different search term
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
