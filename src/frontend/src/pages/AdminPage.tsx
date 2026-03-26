import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Plus, Trash2, Upload } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Subject } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAddMaterial,
  useAddSubject,
  useDeleteMaterial,
  useDeleteSubject,
  useGetAllMaterials,
  useGetAllSubjects,
} from "../hooks/useQueries";
import { uploadBlob } from "../utils/storage";

const YEARS = ["1", "2", "3", "4"];
const SEMESTERS = Array.from({ length: 8 }, (_, i) => String(i + 1));
const MATERIAL_TYPES = [
  { value: "notes", label: "Notes" },
  { value: "documents", label: "Documents" },
  { value: "questionPapers", label: "Question Papers" },
  { value: "assignments", label: "Assignments" },
];
const ICON_NAMES = [
  "BookOpen",
  "Calculator",
  "FlaskConical",
  "Code2",
  "Cpu",
  "Database",
  "Globe",
  "Layers",
  "Network",
  "Sigma",
  "Atom",
  "Pencil",
  "BarChart3",
  "Zap",
  "FileText",
];
const SKELS = ["a", "b", "c"];

export default function AdminPage() {
  const { identity } = useInternetIdentity();
  const { data: allSubjects, isLoading: subjectsLoading } = useGetAllSubjects();
  const { data: allMaterials, isLoading: materialsLoading } =
    useGetAllMaterials();
  const addSubjectMutation = useAddSubject();
  const deleteSubjectMutation = useDeleteSubject();
  const addMaterialMutation = useAddMaterial();
  const deleteMaterialMutation = useDeleteMaterial();

  const [subjectName, setSubjectName] = useState("");
  const [subjectYear, setSubjectYear] = useState("");
  const [subjectSemester, setSubjectSemester] = useState("");
  const [subjectIcon, setSubjectIcon] = useState("BookOpen");

  const [matTitle, setMatTitle] = useState("");
  const [matDesc, setMatDesc] = useState("");
  const [matSubjectId, setMatSubjectId] = useState("");
  const [matType, setMatType] = useState("");
  const [matFile, setMatFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectName || !subjectYear || !subjectSemester) {
      toast.error("Please fill all fields");
      return;
    }
    try {
      await addSubjectMutation.mutateAsync({
        name: subjectName,
        year: Number(subjectYear),
        semester: Number(subjectSemester),
        iconName: subjectIcon,
      });
      toast.success("Subject added!");
      setSubjectName("");
      setSubjectYear("");
      setSubjectSemester("");
    } catch {
      toast.error("Failed to add subject");
    }
  };

  const handleDeleteSubject = async (id: string) => {
    try {
      await deleteSubjectMutation.mutateAsync(id);
      toast.success("Subject deleted");
    } catch {
      toast.error("Failed to delete subject");
    }
  };

  const handleUploadMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!matTitle || !matSubjectId || !matType || !matFile) {
      toast.error("Please fill all required fields and select a file");
      return;
    }
    const subject = (allSubjects ?? []).find((s) => s.id === matSubjectId);
    if (!subject) {
      toast.error("Subject not found");
      return;
    }
    setIsUploading(true);
    setUploadProgress(0);
    try {
      const bytes = new Uint8Array(await matFile.arrayBuffer());
      const blobId = await uploadBlob(bytes, identity, (pct) => {
        setUploadProgress(pct);
      });
      await addMaterialMutation.mutateAsync({
        title: matTitle,
        description: matDesc,
        subjectId: matSubjectId,
        materialType: matType,
        year: subject.year,
        semester: subject.semester,
        blobId,
      });
      toast.success("Material uploaded!");
      setMatTitle("");
      setMatDesc("");
      setMatSubjectId("");
      setMatType("");
      setMatFile(null);
      setUploadProgress(0);
    } catch (err) {
      console.error(err);
      toast.error("Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <main className="flex-1 pb-24 overflow-y-auto" data-ocid="admin.page">
      <Tabs defaultValue="subjects" className="px-5 pt-4">
        <TabsList
          className="w-full grid grid-cols-2 h-10 mb-4"
          style={{ background: "oklch(0.12 0.04 240)" }}
        >
          <TabsTrigger value="subjects" data-ocid="admin.tab">
            Subjects
          </TabsTrigger>
          <TabsTrigger value="materials" data-ocid="admin.tab">
            Materials
          </TabsTrigger>
        </TabsList>

        <TabsContent value="subjects" className="mt-0">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col gap-4"
          >
            <form
              onSubmit={handleAddSubject}
              className="rounded-2xl p-4 flex flex-col gap-3"
              style={{
                background: "oklch(0.13 0.045 240)",
                border: "1px solid oklch(0.22 0.055 240)",
              }}
            >
              <h3 className="text-sm font-semibold text-white">Add Subject</h3>
              <Input
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
                placeholder="Subject name"
                className="h-10 bg-input border-border"
                data-ocid="admin.input"
              />
              <div className="grid grid-cols-2 gap-2">
                <Select value={subjectYear} onValueChange={setSubjectYear}>
                  <SelectTrigger
                    className="h-10 bg-input border-border"
                    data-ocid="admin.select"
                  >
                    <SelectValue placeholder="Year" />
                  </SelectTrigger>
                  <SelectContent>
                    {YEARS.map((y) => (
                      <SelectItem key={y} value={y}>
                        Year {y}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={subjectSemester}
                  onValueChange={setSubjectSemester}
                >
                  <SelectTrigger
                    className="h-10 bg-input border-border"
                    data-ocid="admin.select"
                  >
                    <SelectValue placeholder="Sem" />
                  </SelectTrigger>
                  <SelectContent>
                    {SEMESTERS.map((s) => (
                      <SelectItem key={s} value={s}>
                        Sem {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Select value={subjectIcon} onValueChange={setSubjectIcon}>
                <SelectTrigger
                  className="h-10 bg-input border-border"
                  data-ocid="admin.select"
                >
                  <SelectValue placeholder="Icon" />
                </SelectTrigger>
                <SelectContent>
                  {ICON_NAMES.map((name) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                type="submit"
                disabled={addSubjectMutation.isPending}
                className="h-10 font-semibold"
                style={{ background: "oklch(0.62 0.19 250)", color: "white" }}
                data-ocid="admin.submit_button"
              >
                {addSubjectMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-1" /> Add Subject
                  </>
                )}
              </Button>
            </form>

            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold text-white">
                All Subjects ({allSubjects?.length ?? 0})
              </h3>
              {subjectsLoading ? (
                SKELS.map((k) => (
                  <Skeleton key={k} className="h-14 rounded-xl" />
                ))
              ) : (allSubjects ?? []).length === 0 ? (
                <div
                  className="rounded-xl p-6 text-center"
                  style={{
                    background: "oklch(0.13 0.045 240)",
                    border: "1px solid oklch(0.22 0.055 240)",
                  }}
                  data-ocid="admin.empty_state"
                >
                  <p
                    className="text-sm"
                    style={{ color: "oklch(0.73 0.03 220)" }}
                  >
                    No subjects yet
                  </p>
                </div>
              ) : (
                <div data-ocid="admin.list">
                  {(allSubjects ?? []).map((subject: Subject, idx: number) => (
                    <div
                      key={subject.id}
                      className="rounded-xl px-4 py-3 flex items-center justify-between mb-2"
                      style={{
                        background: "oklch(0.13 0.045 240)",
                        border: "1px solid oklch(0.22 0.055 240)",
                      }}
                      data-ocid={`admin.item.${idx + 1}`}
                    >
                      <div>
                        <p className="text-sm font-medium text-white">
                          {subject.name}
                        </p>
                        <p
                          className="text-xs"
                          style={{ color: "oklch(0.60 0.03 220)" }}
                        >
                          Year {subject.year} &bull; Sem {subject.semester}
                        </p>
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleDeleteSubject(subject.id)}
                        disabled={deleteSubjectMutation.isPending}
                        className="w-8 h-8"
                        style={{ color: "oklch(0.60 0.22 25)" }}
                        data-ocid="admin.delete_button"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </TabsContent>

        <TabsContent value="materials" className="mt-0">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col gap-4"
          >
            <form
              onSubmit={handleUploadMaterial}
              className="rounded-2xl p-4 flex flex-col gap-3"
              style={{
                background: "oklch(0.13 0.045 240)",
                border: "1px solid oklch(0.22 0.055 240)",
              }}
            >
              <h3 className="text-sm font-semibold text-white">
                Upload Material
              </h3>
              <Input
                value={matTitle}
                onChange={(e) => setMatTitle(e.target.value)}
                placeholder="Title *"
                className="h-10 bg-input border-border"
                data-ocid="admin.input"
              />
              <Input
                value={matDesc}
                onChange={(e) => setMatDesc(e.target.value)}
                placeholder="Description"
                className="h-10 bg-input border-border"
                data-ocid="admin.input"
              />
              <Select value={matSubjectId} onValueChange={setMatSubjectId}>
                <SelectTrigger
                  className="h-10 bg-input border-border"
                  data-ocid="admin.select"
                >
                  <SelectValue placeholder="Select subject *" />
                </SelectTrigger>
                <SelectContent>
                  {(allSubjects ?? []).map((s: Subject) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name} (Y{s.year} S{s.semester})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={matType} onValueChange={setMatType}>
                <SelectTrigger
                  className="h-10 bg-input border-border"
                  data-ocid="admin.select"
                >
                  <SelectValue placeholder="Material type *" />
                </SelectTrigger>
                <SelectContent>
                  {MATERIAL_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <label
                className="rounded-xl border-2 border-dashed p-4 flex flex-col items-center gap-2 cursor-pointer"
                style={{
                  borderColor: matFile
                    ? "oklch(0.62 0.19 250)"
                    : "oklch(0.22 0.055 240)",
                }}
                data-ocid="admin.dropzone"
              >
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => setMatFile(e.target.files?.[0] ?? null)}
                  data-ocid="admin.upload_button"
                />
                <Upload
                  className="w-6 h-6"
                  style={{
                    color: matFile
                      ? "oklch(0.62 0.19 250)"
                      : "oklch(0.60 0.03 220)",
                  }}
                />
                <span
                  className="text-xs text-center"
                  style={{
                    color: matFile
                      ? "oklch(0.62 0.19 250)"
                      : "oklch(0.60 0.03 220)",
                  }}
                >
                  {matFile ? matFile.name : "Tap to select file"}
                </span>
              </label>

              {isUploading && (
                <div className="flex flex-col gap-1">
                  <Progress value={uploadProgress} className="h-1.5" />
                  <p
                    className="text-xs"
                    style={{ color: "oklch(0.73 0.03 220)" }}
                  >
                    Uploading... {uploadProgress}%
                  </p>
                </div>
              )}

              <Button
                type="submit"
                disabled={isUploading || addMaterialMutation.isPending}
                className="h-10 font-semibold"
                style={{ background: "oklch(0.62 0.19 250)", color: "white" }}
                data-ocid="admin.submit_button"
              >
                {isUploading || addMaterialMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-1" /> Upload Material
                  </>
                )}
              </Button>
            </form>

            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold text-white">
                All Materials ({allMaterials?.length ?? 0})
              </h3>
              {materialsLoading ? (
                SKELS.map((k) => (
                  <Skeleton key={k} className="h-14 rounded-xl" />
                ))
              ) : (allMaterials ?? []).length === 0 ? (
                <div
                  className="rounded-xl p-6 text-center"
                  style={{
                    background: "oklch(0.13 0.045 240)",
                    border: "1px solid oklch(0.22 0.055 240)",
                  }}
                  data-ocid="admin.empty_state"
                >
                  <p
                    className="text-sm"
                    style={{ color: "oklch(0.73 0.03 220)" }}
                  >
                    No materials yet
                  </p>
                </div>
              ) : (
                <div data-ocid="admin.list">
                  {(allMaterials ?? []).map((m, idx) => (
                    <div
                      key={m.id}
                      className="rounded-xl px-4 py-3 flex items-center justify-between mb-2"
                      style={{
                        background: "oklch(0.13 0.045 240)",
                        border: "1px solid oklch(0.22 0.055 240)",
                      }}
                      data-ocid={`admin.item.${idx + 1}`}
                    >
                      <div className="flex-1 min-w-0 pr-2">
                        <p className="text-sm font-medium text-white truncate">
                          {m.title}
                        </p>
                        <p
                          className="text-xs"
                          style={{ color: "oklch(0.60 0.03 220)" }}
                        >
                          {m.materialType}
                        </p>
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => deleteMaterialMutation.mutate(m.id)}
                        disabled={deleteMaterialMutation.isPending}
                        className="w-8 h-8 flex-shrink-0"
                        style={{ color: "oklch(0.60 0.22 25)" }}
                        data-ocid="admin.delete_button"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </TabsContent>
      </Tabs>
    </main>
  );
}
