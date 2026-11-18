import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import type { UserMember, CreateUserPayload, RoleType } from "../types/types";

export function useUsers(params?: {
  search?: string;
  role?: string;
  status?: string;
  cursor?: string;
  limit?: number;
  excludeExternal?: boolean;
  enabled?: boolean;
}) {
  const axiosPrivate = useAxiosPrivate();

  return useQuery<{
    users: UserMember[];
    faculties: UserMember[];
    nextCursor: string | null;
    hasNextPage: boolean;
    total?: number;
  }>({
    queryKey: ["users", "faculties", params],
    queryFn: async () => {
      const response = await axiosPrivate.get("/faculty", {
        params,
      });
      const data = response.data?.data;
      if (data && typeof data === "object" && ("faculties" in data || "users" in data)) {
        const userList = data.users ?? data.faculties ?? [];
        return {
          users: userList,
          faculties: userList,
          nextCursor: data.nextCursor ?? null,
          hasNextPage: !!data.hasNextPage,
          total: data.total ?? userList.length ?? 0,
        };
      }
      const rawList = Array.isArray(data) ? data : [];
      return {
        users: rawList,
        faculties: rawList,
        nextCursor: null,
        hasNextPage: false,
        total: rawList.length,
      };
    },
    enabled: params?.enabled ?? true,
    staleTime: 1000 * 60 * 5, // 5 minutes cache
    refetchOnWindowFocus: false,
  });
}

export const useFaculties = useUsers;

export function useUser(
  id?: string | null,
  options?: { enabled?: boolean },
) {
  const axiosPrivate = useAxiosPrivate();

  return useQuery<{
    user: UserMember;
    faculty: UserMember;
  }>({
    queryKey: ["user", id],
    queryFn: async () => {
      const response = await axiosPrivate.get(`/faculty/${id}`);
      const data = response.data?.data;
      const user = data?.user || data?.faculty || data;
      return {
        user,
        faculty: user,
      };
    },
    enabled: (options?.enabled ?? true) && Boolean(id),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
}

export const useFaculty = useUser;

export function useCreateUser() {
  const axiosPrivate = useAxiosPrivate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateUserPayload) => {
      return await axiosPrivate.post("/faculty", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["faculties"] });
    },
  });
}

export const useCreateFaculty = useCreateUser;

export function useBulkCreateUser() {
  const axiosPrivate = useAxiosPrivate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      members: Array<{
        name?: string;
        firstName?: string;
        middleName?: string;
        lastName?: string;
        email: string;
        role?: string;
        employeeId?: string;
        phoneNumber?: string;
        companyName?: string;
        location?: string;
      }>,
    ) => {
      return await axiosPrivate.post("/faculty/bulk", { members });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["faculties"] });
    },
  });
}

export const useBulkCreateFaculty = useBulkCreateUser;

export function useToggleUserStatus() {
  const axiosPrivate = useAxiosPrivate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      accountStatus,
      isActive,
    }: {
      id: string;
      accountStatus?: "ACTIVE" | "DEACTIVATED" | string;
      isActive?: boolean;
    }) => {
      return await axiosPrivate.patch(`/faculty/${id}/status`, {
        accountStatus,
        isActive,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["faculties"] });
      queryClient.invalidateQueries({ queryKey: ["faculty"] });
      queryClient.invalidateQueries({ queryKey: ["user"] });
      queryClient.invalidateQueries({ queryKey: ["active-dean"] });
    },
  });
}

export const useToggleFacultyStatus = useToggleUserStatus;

export function useBulkToggleUserStatus() {
  const axiosPrivate = useAxiosPrivate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      ids,
      accountStatus,
      isActive,
    }: {
      ids: string[];
      accountStatus: "ACTIVE" | "DEACTIVATED";
      isActive: boolean;
    }) => {
      const results = await Promise.allSettled(
        ids.map((id) =>
          axiosPrivate.patch(`/faculty/${id}/status`, {
            accountStatus,
            isActive,
          })
        )
      );
      return results;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["faculties"] });
      queryClient.invalidateQueries({ queryKey: ["faculty"] });
      queryClient.invalidateQueries({ queryKey: ["user"] });
      queryClient.invalidateQueries({ queryKey: ["active-dean"] });
    },
  });
}

export function useUpdateUserRole() {
  const axiosPrivate = useAxiosPrivate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      role,
    }: {
      id: string;
      role: RoleType | string;
    }) => {
      return await axiosPrivate.patch(`/faculty/${id}/role`, { role });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["faculties"] });
      queryClient.invalidateQueries({ queryKey: ["faculty"] });
      queryClient.invalidateQueries({ queryKey: ["user"] });
      queryClient.invalidateQueries({ queryKey: ["active-dean"] });
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}

export const useUpdateFacultyRole = useUpdateUserRole;

export function useUpdateUser() {
  const axiosPrivate = useAxiosPrivate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      ...data
    }: {
      id: string;
      name?: string;
      employeeId?: string;
      phoneNumber?: string;
      location?: string;
      companyName?: string;
      role?: RoleType | string;
      accountStatus?: "ACTIVE" | "DEACTIVATED" | string;
      isActive?: boolean;
    }) => {
      return await axiosPrivate.patch(`/faculty/${id}`, data);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["faculties"] });
      queryClient.invalidateQueries({ queryKey: ["faculty"] });
      queryClient.invalidateQueries({ queryKey: ["faculty", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["user"] });
      queryClient.invalidateQueries({ queryKey: ["user", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["active-dean"] });
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}

export const useUpdateFaculty = useUpdateUser;

export function useActiveDean(enabled: boolean = true) {
  const axiosPrivate = useAxiosPrivate();

  return useQuery<{
    id: string;
    name: string;
    email: string;
    employeeId?: string;
  } | null>({
    queryKey: ["active-dean"],
    queryFn: async () => {
      const response = await axiosPrivate.get("/faculty/active-dean");
      return response.data?.data?.activeDean || null;
    },
    enabled,
    staleTime: 1000 * 30, // 30 seconds cache
    refetchOnWindowFocus: true,
  });
}

export function useSubjects(params?: {
  isPublished?: boolean;
  status?: string;
  authorId?: string;
  search?: string;
  all?: boolean;
}) {
  const axiosPrivate = useAxiosPrivate();

  return useQuery({
    queryKey: ["subjects", "categories", params],
    queryFn: async () => {
      const cleanParams = params
        ? Object.fromEntries(
            Object.entries(params).filter(
              ([_, val]) => val !== undefined && val !== ""
            )
          )
        : undefined;

      const response = await axiosPrivate.get("/questions/category/get", {
        params: cleanParams,
      });
      return response.data?.data?.subjects ?? response.data?.data?.categories ?? response.data?.data ?? [];
    },
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
}

export const useCategories = useSubjects;

export function useUpdateUserSubjects() {
  const axiosPrivate = useAxiosPrivate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      categoryIds,
      subjectIds,
    }: {
      id: string;
      categoryIds?: string[];
      subjectIds?: string[];
    }) => {
      const ids = subjectIds || categoryIds || [];
      const response = await axiosPrivate.patch(`/faculty/${id}/categories`, {
        categoryIds: ids,
        subjectIds: ids,
      });
      return response.data?.data || response.data;
    },
    onMutate: async ({ id, categoryIds, subjectIds }) => {
      const ids = subjectIds || categoryIds || [];
      await queryClient.cancelQueries({ queryKey: ["user", id] });
      await queryClient.cancelQueries({ queryKey: ["faculty", id] });
      await queryClient.cancelQueries({ queryKey: ["users"] });
      await queryClient.cancelQueries({ queryKey: ["faculties"] });
      await queryClient.cancelQueries({ queryKey: ["subjects"] });
      await queryClient.cancelQueries({ queryKey: ["categories"] });

      const previousUser = queryClient.getQueryData(["user", id]);
      const previousFaculty = queryClient.getQueryData(["faculty", id]);

      const updateUserEntry = (old: any) => {
        if (!old) return old;
        const target = old.user || old.faculty || old.data || old;
        const updated = {
          ...target,
          handledSubjectIds: ids,
          handledCategoryIds: ids,
        };
        if (old.user || old.faculty) {
          return {
            ...old,
            user: updated,
            faculty: updated,
          };
        }
        return old.data ? { ...old, data: updated } : updated;
      };

      queryClient.setQueryData(["user", id], updateUserEntry);
      queryClient.setQueryData(["faculty", id], updateUserEntry);

      const updateListQueries = (old: any) => {
        if (!old) return old;
        const list = old.users || old.faculties || (Array.isArray(old) ? old : null);
        if (!Array.isArray(list)) return old;

        const updatedList = list.map((f: any) =>
          f.id === id ? { ...f, handledCategoryIds: ids, handledSubjectIds: ids } : f
        );

        if (old.users || old.faculties) {
          return {
            ...old,
            ...(old.users ? { users: updatedList } : {}),
            ...(old.faculties ? { faculties: updatedList } : {}),
          };
        }
        return updatedList;
      };

      queryClient.setQueriesData({ queryKey: ["users"] }, updateListQueries);
      queryClient.setQueriesData({ queryKey: ["faculties"] }, updateListQueries);

      return { previousUser, previousFaculty };
    },
    onError: (_err, { id }, context) => {
      if (context?.previousUser) {
        queryClient.setQueryData(["user", id], context.previousUser);
      }
      if (context?.previousFaculty) {
        queryClient.setQueryData(["faculty", id], context.previousFaculty);
      }
    },
    onSettled: (_data, _error, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["user", id] });
      queryClient.invalidateQueries({ queryKey: ["user"] });
      queryClient.invalidateQueries({ queryKey: ["faculty", id] });
      queryClient.invalidateQueries({ queryKey: ["faculty"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["faculties"] });
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}

export const useUpdateFacultyCategories = useUpdateUserSubjects;
export const useUpdateSubjects = useUpdateUserSubjects;
