import apiClient from "./api";
import { CollaborationRequest, Investor, DashboardStats } from "../types";

export const entrepreneurService = {
  // Dashboard ki stats laane ke liye
  getStats: async (): Promise<DashboardStats> => {
    const response = await apiClient.get("/entrepreneur/stats");
    return response.data;
  },

  getAllInvestors: async (): Promise<Investor[]> => {
    const response = await apiClient.get("/users/investors");
    return response.data;
  },

  getRequests: async (userId: string): Promise<CollaborationRequest[]> => {
    const response = await apiClient.get(
      `/collaboration/entrepreneur/${userId}`,
    );
    return response.data;
  },

  updateRequestStatus: async (
    requestId: string,
    status: "accepted" | "rejected",
  ) => {
    const response = await apiClient.patch(`/collaboration/${requestId}`, {
      status,
    });
    return response.data;
  },

  getRecommendedInvestors: async (): Promise<Investor[]> => {
    const response = await apiClient.get("/users/investors/recommended");
    return response.data;
  },
};
