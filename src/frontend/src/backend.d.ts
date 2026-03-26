import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Subject {
    id: SubjectId;
    semester: Semester;
    name: string;
    year: Year;
    iconName: string;
}
export interface Material {
    id: string;
    title: string;
    semester: Semester;
    year: Year;
    description: string;
    subjectId: SubjectId;
    blobId: BlobId;
    uploadDate: Time;
    materialType: MaterialType;
}
export type Year = number;
export type Time = bigint;
export type BlobId = string;
export type Semester = number;
export type SubjectId = string;
export interface UserProfile {
    semester: Semester;
    year: Year;
    fullName: string;
    isAdmin: boolean;
}
export enum MaterialType {
    documents = "documents",
    questionPapers = "questionPapers",
    assignments = "assignments",
    notes = "notes"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addMaterial(title: string, description: string, subjectId: string, materialType: string, year: bigint, semester: bigint, blobId: string): Promise<void>;
    addSubject(name: string, year: bigint, semester: bigint, iconName: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteMaterial(id: string): Promise<void>;
    deleteSubject(id: string): Promise<void>;
    getAllMaterials(): Promise<Array<Material>>;
    getAllMaterialsForSubject(subjectId: string): Promise<Array<Material>>;
    getAllSubjects(): Promise<Array<Subject>>;
    getAllUserProfiles(): Promise<Array<UserProfile>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getMaterialById(id: string): Promise<Material | null>;
    getMaterialTypeName(materialType: MaterialType): Promise<string>;
    getMaterials(subjectId: string, materialType: string | null): Promise<Array<Material>>;
    getSubjectById(id: string): Promise<Subject | null>;
    getSubjects(year: bigint, semester: bigint): Promise<Array<Subject>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isAdmin(): Promise<boolean>;
    isCallerAdmin(): Promise<boolean>;
    saveUserProfile(name: string, year: bigint, semester: bigint): Promise<void>;
    searchMaterialsByTitleOrDescription(searchQuery: string): Promise<Array<Material>>;
}
