// src/hooks/useServices.js
import axiosInstance from "@/utils/axiosInstance";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./use-auth";

export const useBrand = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const brandQuery = useQuery({
    queryKey: ["brand", "all"],
    queryFn: () =>
      axiosInstance.get("/loadCompanies.php").then((res) => res.data),
  });

  const brandProductQuery = useQuery({
    queryKey: ["brand", "products"],
    queryFn: () =>
      axiosInstance.get("/loadCompaniesforParts.php").then((res) => res.data),
  });

  const brandVehicalQuery = useQuery({
    queryKey: ["brand", "vehicles"],
    queryFn: () =>
      axiosInstance
        .get("/loadCompaniesforVehicles.php")
        .then((res) => res.data),
  });

  const addBrandMutation = useMutation({
    mutationFn: (data) => axiosInstance.post("/addCompany.php", {...data,userId:user?.id}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["brand"] }),
  });

  const updateBrandMutation = useMutation({
    mutationFn: ({ data }) => axiosInstance.post(`/updateCompany.php`, {...data,userId:user?.id}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["brand"] }),
  });

  const deleteBrandMutation = useMutation({
    mutationFn: (id) => axiosInstance.delete(`/services/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["brand"] }),
  });

  return {
    brandQuery,
    brandProductQuery,
    brandVehicalQuery,
    addBrandMutation,
    updateBrandMutation,
    deleteBrandMutation,
  };
};
