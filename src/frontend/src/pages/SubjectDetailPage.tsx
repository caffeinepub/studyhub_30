import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useParams } from "@tanstack/react-router";
import {
  BookOpen,
  ClipboardList,
  Clock,
  Download,
  File,
  FileText,
  HelpCircle,
  Search,
} from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import type { Material } from "../backend.d";
import { useGetMaterials } from "../hooks/useQueries";
import { getBlobUrl } from "../utils/storage";

const TABS = [
  { value: "notes", label: "Notes", icon: BookOpen },
  { value: "documents", label: "Docs", icon: FileText },
  { value: "questionPapers", label: "Papers", icon: HelpCircle },
  { value: "assignments", label: "Tasks", icon: ClipboardList },
];

const SKELS = ["a", "b", "c"];

function formatDate(ts: bigint): string {
  const ms = Number(ts / BigInt(1_000_000));
  return new Date(ms).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function MaterialCard({ material }: { material: Material }) {
  const handleDownload = useCallback(async () => {
    try {
      const url = await getBlobUrl(material.blobId);
      window.open(url, "_blank");
    } catch {
      toast.error("Could not open file");
    }
  }, [material.blobId]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl p-4 flex items-start gap-3"
      style={{
        background: "oklch(0.15 0.05 240)",
        border: "1px solid oklch(0.22 0.055 240)",
      }}
    >
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{ background: "oklch(0.62 0.19 250 / 0.12)" }}
      >
        <File className="w-4 h-4" style={{ color: "oklch(0.62 0.19 250)" }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-white truncate">
          {material.title}
        </p>
        {material.description && (
          <p
            className="text-xs mt-0.5 line-clamp-2"
            style={{ color: "oklch(0.73 0.03 220)" }}
          >
            {material.description}
          </p>
        )}
        <div className="flex items-center gap-1.5 mt-1.5">
          <Clock
            className="w-3 h-3"
            style={{ color: "oklch(0.60 0.03 220)" }}
          />
          <span className="text-xs" style={{ color: "oklch(0.60 0.03 220)" }}>
            {formatDate(material.uploadDate)}
          </span>
        </div>
      </div>
      <Button
        size="icon"
        variant="ghost"
        onClick={handleDownload}
        className="w-8 h-8 flex-shrink-0"
        style={{ color: "oklch(0.62 0.19 250)" }}
        data-ocid="materials.button"
      >
        <Download className="w-4 h-4" />
      </Button>
    </motion.div>
  );
}

export default function SubjectDetailPage() {
  const { subjectId } = useParams({ from: "/subject/$subjectId" });
  const [activeTab, setActiveTab] = useState("notes");
  const [search, setSearch] = useState("");

  const { data: materials, isLoading } = useGetMaterials(subjectId, activeTab);

  const filtered =
    materials?.filter(
      (m) =>
        m.title.toLowerCase().includes(search.toLowerCase()) ||
        m.description.toLowerCase().includes(search.toLowerCase()),
    ) ?? [];

  return (
    <main className="flex-1 pb-24 overflow-y-auto" data-ocid="subject.page">
      <div className="px-5 pt-4">
        <div className="relative mb-4">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
            style={{ color: "oklch(0.60 0.03 220)" }}
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search materials..."
            className="pl-9 h-10 bg-input border-border text-foreground"
            data-ocid="subject.search_input"
          />
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList
            className="w-full grid grid-cols-4 h-9 p-1"
            style={{ background: "oklch(0.12 0.04 240)" }}
          >
            {TABS.map(({ value, label }) => (
              <TabsTrigger
                key={value}
                value={value}
                className="text-xs"
                data-ocid="subject.tab"
              >
                {label}
              </TabsTrigger>
            ))}
          </TabsList>

          {TABS.map(({ value, icon: Icon }) => (
            <TabsContent key={value} value={value} className="mt-4">
              {isLoading ? (
                <div className="flex flex-col gap-3">
                  {SKELS.map((k) => (
                    <Skeleton key={k} className="h-20 rounded-xl" />
                  ))}
                </div>
              ) : filtered.length > 0 ? (
                <div className="flex flex-col gap-3" data-ocid="subject.list">
                  {filtered.map((m, idx) => (
                    <div key={m.id} data-ocid={`subject.item.${idx + 1}`}>
                      <MaterialCard material={m} />
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  className="rounded-xl p-8 text-center"
                  style={{
                    background: "oklch(0.13 0.045 240)",
                    border: "1px solid oklch(0.22 0.055 240)",
                  }}
                  data-ocid="subject.empty_state"
                >
                  <Icon
                    className="w-9 h-9 mx-auto mb-3"
                    style={{ color: "oklch(0.62 0.19 250)" }}
                  />
                  <p className="text-sm font-medium text-white">
                    No {value} available
                  </p>
                  <p
                    className="text-xs mt-1"
                    style={{ color: "oklch(0.73 0.03 220)" }}
                  >
                    Check back later or ask your instructor.
                  </p>
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </main>
  );
}
