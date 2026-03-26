import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Material, Subject, UserProfile } from "../backend.d";
import { useActor } from "./useActor";

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useGetSubjects(year: number, semester: number) {
  const { actor, isFetching } = useActor();
  return useQuery<Subject[]>({
    queryKey: ["subjects", year, semester],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getSubjects(BigInt(year), BigInt(semester));
    },
    enabled: !!actor && !isFetching && year > 0 && semester > 0,
  });
}

export function useGetAllSubjects() {
  const { actor, isFetching } = useActor();
  return useQuery<Subject[]>({
    queryKey: ["allSubjects"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllSubjects();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetMaterials(
  subjectId: string,
  materialType: string | null,
) {
  const { actor, isFetching } = useActor();
  return useQuery<Material[]>({
    queryKey: ["materials", subjectId, materialType],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMaterials(subjectId, materialType);
    },
    enabled: !!actor && !isFetching && !!subjectId,
  });
}

export function useGetAllMaterials() {
  const { actor, isFetching } = useActor();
  return useQuery<Material[]>({
    queryKey: ["allMaterials"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllMaterials();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSearchMaterials(query: string) {
  const { actor, isFetching } = useActor();
  return useQuery<Material[]>({
    queryKey: ["searchMaterials", query],
    queryFn: async () => {
      if (!actor) return [];
      if (!query.trim()) return [];
      return actor.searchMaterialsByTitleOrDescription(query);
    },
    enabled: !!actor && !isFetching && query.trim().length > 0,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      year,
      semester,
    }: {
      name: string;
      year: number;
      semester: number;
    }) => {
      if (!actor) throw new Error("Actor not available");
      await actor.saveUserProfile(name, BigInt(year), BigInt(semester));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}

export function useAddSubject() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      year,
      semester,
      iconName,
    }: {
      name: string;
      year: number;
      semester: number;
      iconName: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      await actor.addSubject(name, BigInt(year), BigInt(semester), iconName);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allSubjects"] });
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
    },
  });
}

export function useDeleteSubject() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Actor not available");
      await actor.deleteSubject(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allSubjects"] });
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
    },
  });
}

export function useAddMaterial() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      title,
      description,
      subjectId,
      materialType,
      year,
      semester,
      blobId,
    }: {
      title: string;
      description: string;
      subjectId: string;
      materialType: string;
      year: number;
      semester: number;
      blobId: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      await actor.addMaterial(
        title,
        description,
        subjectId,
        materialType,
        BigInt(year),
        BigInt(semester),
        blobId,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["materials"] });
      queryClient.invalidateQueries({ queryKey: ["allMaterials"] });
    },
  });
}

export function useDeleteMaterial() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Actor not available");
      await actor.deleteMaterial(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["materials"] });
      queryClient.invalidateQueries({ queryKey: ["allMaterials"] });
    },
  });
}
