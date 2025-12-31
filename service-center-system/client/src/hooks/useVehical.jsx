// src/hooks/useProduct.js
import axiosInstance from "@/utils/axiosInstance";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./use-auth";

const key = ["vehical"];

export const useVehical = () => {
  const queryClient = useQueryClient();
   const { user } = useAuth();

  const modelQuery = useQuery({
    queryKey: key,
    queryFn: () =>
      axiosInstance.get("/loadModelsforVehicles.php").then((res) => res.data),
  });

  const vehicalQuery = useQuery({
    queryKey: key,
    queryFn: () =>
      axiosInstance.get("/loadVehicles.php").then((res) => res.data),
  });

  const addVehicalMutation = useMutation({
    mutationFn: (data) => axiosInstance.post("/addVehicle.php", {...data,userId:user?.id}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  const updateVehicalMutation = useMutation({
    mutationFn: ({ data }) =>
      axiosInstance.post(`/updateVehicle.php`, {...data,userId:user?.id}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  const deleteVehicalMutation = useMutation({
    mutationFn: (id) => axiosInstance.delete(`/services/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  return {
    modelQuery,
    vehicalQuery,
    addVehicalMutation,
    updateVehicalMutation,
    deleteVehicalMutation,
  };
};
