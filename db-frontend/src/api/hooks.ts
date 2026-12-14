import axios from 'axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient, type ApiEnvelope } from './client';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'admin';
  mustChangePassword: boolean;
}

export interface Organization {
  id: string;
  name: string;
  description: string;
  services: string[];
  location: {
    region: string;
    city: string;
    address: string;
    point: { type: string; coordinates: [number, number] };
  };
  operatingHours: string;
  contacts: {
    phone?: string;
    hotline?: string;
    email?: string;
    website?: string;
  };
  verificationDocs: string[];
  status: 'pending' | 'verified' | 'rejected' | 'suspended';
  lastCheckedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationApplication {
  id: string;
  organizationName: string;
  email: string;
  phone: string;
  organizationType: string;
  description: string;
  address: string;
  servicesOffered: string[];
  languages: string[];
  contactPerson?: { name?: string; position?: string };
  verificationDocs: string[];
  region?: string;
  city?: string;
  location?: { type: 'Point'; coordinates: [number, number] };
  operatingHours?: string;
  organizationId?: string;
  adminNote?: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedAt?: string | null;
  rejectionReason?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type OrganizationApplicationRow = Pick<
  OrganizationApplication,
  | 'id'
  | 'organizationName'
  | 'email'
  | 'phone'
  | 'organizationType'
  | 'city'
  | 'region'
  | 'status'
  | 'createdAt'
>;

export interface ApplicationApprovalResult {
  applicationId: string;
  organizationId: string;
  userId: string;
  status: 'approved';
  temporaryPassword: string;
  organizerPortalUrl: string;
}

export interface Story {
  id: string;
  content: string;
  purpose: string;
  language: 'am' | 'om' | 'en';
  status: 'pending' | 'approved' | 'rejected' | 'removed';
  moderationNote?: string;
  redactedBy?: string;
  redactedAt?: string;
  removalRequestedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Question {
  id: string;
  text: string;
  language: 'am' | 'om' | 'en';
  status: 'pending' | 'answered' | 'rejected';
  answer?: string;
  answeredBy?: { name: string; email: string };
  isGeneralInfoLabel: boolean;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Material {
  id: string;
  title: string;
  body: string;
  language: 'am' | 'om' | 'en';
  category: string;
  status: 'draft' | 'published';
  createdAt: string;
  updatedAt: string;
}

export interface SafetyReport {
  id: string;
  type: string;
  targetType: string;
  targetId?: string;
  description: string;
  status: 'open' | 'in_review' | 'resolved' | 'dismissed';
  adminNote?: string;
  resolvedBy?: { name: string; email: string };
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: 'org_admin' | 'volunteer';
  organizationId?: string;
  organizationName?: string;
  isActive: boolean;
  mustChangePassword: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actor: { name: string; email: string; role: string };
  action: string;
  entity: string;
  entityId: string;
  timestamp: string;
}

export interface Stats {
  pendingOrganizations: number;
  pendingStories: number;
  unansweredQuestions: number;
  openSafetyReports: number;
  overdueRechecks: number;
  verifiedOrganizations: number;
  requestCountsByStatus: Record<string, number>;
  referredWithConsent: number;
  averageResponseTimeHours: number;
  organizationResponseTimes: {
    organizationId?: string;
    organizationName: string;
    averageResponseTimeHours: number;
    requestCount: number;
  }[];
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Auth hooks
export function useAdminSession() {
  return useQuery({
    queryKey: ['auth', 'me'],
    retry: false,
    queryFn: async () => {
      try {
        const res = await apiClient.get<ApiEnvelope<{ user: AdminUser }>>('/auth/me');
        return res.data.data?.user ?? null;
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          return null;
        }
        throw error;
      }
    },
  });
}

export function useLoginMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: { email: string; password: string }) => {
      const res = await apiClient.post<ApiEnvelope<{ user: AdminUser }>>('/auth/login', body);
      return res.data.data!.user;
    },
    onSuccess: (user) => {
      queryClient.setQueryData(['auth', 'me'], user);
    },
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await apiClient.post('/auth/logout');
    },
    onSuccess: () => {
      queryClient.setQueryData(['auth', 'me'], null);
    },
  });
}

export function useChangePasswordMutation() {
  return useMutation({
    mutationFn: async (body: { currentPassword: string; newPassword: string }) => {
      await apiClient.post('/auth/change-password', body);
    },
  });
}

// Stats hook
export function useStats() {
  return useQuery({
    queryKey: ['stats'],
    queryFn: async () => {
      const res = await apiClient.get<ApiEnvelope<Stats>>('/stats');
      return res.data.data!;
    },
  });
}

// Organizations hooks
export function useOrganizations(params: {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  overdue?: boolean;
}) {
  return useQuery({
    queryKey: ['organizations', params],
    queryFn: async () => {
      const res = await apiClient.get<
        ApiEnvelope<{ organizations: Organization[]; pagination: any }>
      >('/organizations', { params });
      return {
        items: res.data.data!.organizations,
        pagination: res.data.data!.pagination,
      };
    },
  });
}

export function useOrganization(id: string) {
  return useQuery({
    queryKey: ['organizations', id],
    queryFn: async () => {
      const res = await apiClient.get<ApiEnvelope<Organization>>(`/organizations/${id}`);
      return res.data.data!;
    },
    enabled: !!id,
  });
}

export function useApplications(params: {
  page?: number;
  limit?: number;
  status?: OrganizationApplication['status'];
  search?: string;
}) {
  return useQuery({
    queryKey: ['applications', params],
    queryFn: async () => {
      const res = await apiClient.get<
        ApiEnvelope<{
          applications: OrganizationApplicationRow[];
          pagination: PaginatedResponse<OrganizationApplication>['pagination'];
        }>
      >('/applications', { params });
      return res.data.data!;
    },
  });
}

export function useApplication(id: string) {
  return useQuery({
    queryKey: ['applications', id],
    queryFn: async () => {
      const res = await apiClient.get<ApiEnvelope<OrganizationApplication>>(`/applications/${id}`);
      return res.data.data!;
    },
    enabled: !!id,
  });
}

export function useApproveApplicationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await apiClient.patch<ApiEnvelope<ApplicationApprovalResult>>(
        `/applications/${id}/approve`,
      );
      return res.data.data!;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      queryClient.invalidateQueries({ queryKey: ['organizations'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
    },
  });
}

export function useRejectApplicationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason: string }) => {
      const res = await apiClient.patch<ApiEnvelope<{ applicationId: string; status: string }>>(
        `/applications/${id}/reject`,
        { reason },
      );
      return res.data.data!;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
    },
  });
}

export function useVerifyOrganizationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, body }: { id: string; body: { orgAdminEmail: string; orgAdminName: string } }) => {
      const res = await apiClient.patch<ApiEnvelope<any>>(`/organizations/${id}/verify`, body);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organizations'] });
    },
  });
}

export function useRejectOrganizationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, body }: { id: string; body: { reason: string } }) => {
      const res = await apiClient.patch<ApiEnvelope<any>>(`/organizations/${id}/reject`, body);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organizations'] });
    },
  });
}

export function useSuspendOrganizationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await apiClient.patch<ApiEnvelope<any>>(`/organizations/${id}/suspend`);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organizations'] });
    },
  });
}

export function useUnsuspendOrganizationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await apiClient.patch<ApiEnvelope<any>>(`/organizations/${id}/unsuspend`);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organizations'] });
    },
  });
}

export function useRecheckOrganizationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, body }: { id: string; body?: { note?: string } }) => {
      const res = await apiClient.patch<ApiEnvelope<any>>(`/organizations/${id}/recheck`, body || {});
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organizations'] });
    },
  });
}

// Stories hooks
export function useStories(params: {
  page?: number;
  limit?: number;
  status?: string;
  purpose?: string;
  language?: string;
}) {
  return useQuery({
    queryKey: ['stories', params],
    queryFn: async () => {
      const res = await apiClient.get<ApiEnvelope<{ stories: Story[]; pagination: any }>>('/stories', {
        params,
      });
      return {
        items: res.data.data!.stories,
        pagination: res.data.data!.pagination,
      };
    },
  });
}

export function useStory(id: string) {
  return useQuery({
    queryKey: ['stories', id],
    queryFn: async () => {
      const res = await apiClient.get<ApiEnvelope<Story>>(`/stories/${id}`);
      return res.data.data!;
    },
    enabled: !!id,
  });
}

export function useApproveStoryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, body }: { id: string; body?: { moderationNote?: string } }) => {
      const res = await apiClient.patch<ApiEnvelope<any>>(`/stories/${id}/approve`, body || {});
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stories'] });
    },
  });
}

export function useRejectStoryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, body }: { id: string; body: { moderationNote?: string } }) => {
      const res = await apiClient.patch<ApiEnvelope<any>>(`/stories/${id}/reject`, body);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stories'] });
    },
  });
}

export function useRemoveStoryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await apiClient.patch<ApiEnvelope<any>>(`/stories/${id}/remove`);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stories'] });
    },
  });
}

export function useRedactStoryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, body }: { id: string; body: { content: string } }) => {
      const res = await apiClient.patch<ApiEnvelope<any>>(`/stories/${id}/redact`, body);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stories'] });
    },
  });
}

export function useStoryRemovalRequests() {
  return useQuery({
    queryKey: ['stories', 'removal-requests'],
    queryFn: async () => {
      const res = await apiClient.get<ApiEnvelope<{ stories: Story[] }>>('/stories/removal-requests');
      return res.data.data!.stories;
    },
  });
}

export function useProcessStoryRemovalMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await apiClient.patch<ApiEnvelope<any>>(`/stories/${id}/process-removal`);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stories'] });
      queryClient.invalidateQueries({ queryKey: ['stories', 'removal-requests'] });
    },
  });
}

// Questions hooks
export function useQuestions(params: { page?: number; limit?: number; status?: string; published?: boolean }) {
  return useQuery({
    queryKey: ['questions', params],
    queryFn: async () => {
      const res = await apiClient.get<ApiEnvelope<{ questions: Question[]; pagination: any }>>('/questions', {
        params,
      });
      return {
        items: res.data.data!.questions,
        pagination: res.data.data!.pagination,
      };
    },
  });
}

export function useAnswerQuestionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      body,
    }: {
      id: string;
      body: { answer: string; isGeneralInfoLabel?: boolean; isPublished?: boolean };
    }) => {
      const res = await apiClient.patch<ApiEnvelope<any>>(`/questions/${id}/answer`, body);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['questions'] });
    },
  });
}

export function usePublishQuestionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await apiClient.patch<ApiEnvelope<any>>(`/questions/${id}/publish`);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['questions'] });
    },
  });
}

export function useUnpublishQuestionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await apiClient.patch<ApiEnvelope<any>>(`/questions/${id}/unpublish`);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['questions'] });
    },
  });
}

// Materials hooks
export function useMaterials(params: {
  page?: number;
  limit?: number;
  language?: string;
  category?: string;
  status?: string;
}) {
  return useQuery({
    queryKey: ['materials', params],
    queryFn: async () => {
      const res = await apiClient.get<ApiEnvelope<{ materials: Material[]; pagination: any }>>('/materials', {
        params,
      });
      return {
        items: res.data.data!.materials,
        pagination: res.data.data!.pagination,
      };
    },
  });
}

export function useMaterial(id: string) {
  return useQuery({
    queryKey: ['materials', id],
    queryFn: async () => {
      const res = await apiClient.get<ApiEnvelope<Material>>(`/materials/${id}`);
      return res.data.data!;
    },
    enabled: !!id,
  });
}

export function useCreateMaterialMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: {
      title: string;
      body: string;
      language: string;
      category: string;
      status: string;
    }) => {
      const res = await apiClient.post<ApiEnvelope<Material>>('/materials', body);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['materials'] });
    },
  });
}

export function useUpdateMaterialMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      body,
    }: {
      id: string;
      body: Partial<{
        title: string;
        body: string;
        language: string;
        category: string;
        status: string;
      }>;
    }) => {
      const res = await apiClient.patch<ApiEnvelope<Material>>(`/materials/${id}`, body);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['materials'] });
    },
  });
}

export function useDeleteMaterialMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/materials/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['materials'] });
    },
  });
}

// Safety Reports hooks
export function useSafetyReports(params: {
  page?: number;
  limit?: number;
  status?: string;
  type?: string;
  targetType?: string;
}) {
  return useQuery({
    queryKey: ['safety-reports', params],
    queryFn: async () => {
      const res = await apiClient.get<
        ApiEnvelope<{ reports: SafetyReport[]; pagination: any }>
      >('/safety-reports', { params });
      return {
        items: res.data.data!.reports,
        pagination: res.data.data!.pagination,
      };
    },
  });
}

export function useSafetyReport(id: string) {
  return useQuery({
    queryKey: ['safety-reports', id],
    queryFn: async () => {
      const res = await apiClient.get<ApiEnvelope<SafetyReport>>(`/safety-reports/${id}`);
      return res.data.data!;
    },
    enabled: !!id,
  });
}

export function useUpdateSafetyReportMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      body,
    }: {
      id: string;
      body: { status: string; adminNote?: string };
    }) => {
      const res = await apiClient.patch<ApiEnvelope<any>>(`/safety-reports/${id}`, body);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['safety-reports'] });
    },
  });
}

// Users hooks
export function useUsers(params: {
  page?: number;
  limit?: number;
  organizationId?: string;
  role?: string;
  active?: boolean;
}) {
  return useQuery({
    queryKey: ['users', params],
    queryFn: async () => {
      const res = await apiClient.get<ApiEnvelope<{ users: StaffUser[]; pagination: any }>>('/users', {
        params,
      });
      return {
        items: res.data.data!.users,
        pagination: res.data.data!.pagination,
      };
    },
  });
}

export function useActivateUserMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await apiClient.patch<ApiEnvelope<any>>(`/users/${id}/activate`);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
}

export function useDeactivateUserMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await apiClient.patch<ApiEnvelope<any>>(`/users/${id}/deactivate`);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
}

export function useResetUserPasswordMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await apiClient.post<ApiEnvelope<{ temporaryPassword: string }>>(`/users/${id}/reset-password`);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
}

// Audit Logs hooks
export function useAuditLogs(params: {
  page?: number;
  limit?: number;
  actor?: string;
  action?: string;
  entity?: string;
  startDate?: string;
  endDate?: string;
}) {
  return useQuery({
    queryKey: ['audit-logs', params],
    queryFn: async () => {
      const res = await apiClient.get<ApiEnvelope<{ logs: AuditLog[]; pagination: any }>>('/audit-logs', {
        params,
      });
      return {
        items: res.data.data!.logs,
        pagination: res.data.data!.pagination,
      };
    },
  });
}
