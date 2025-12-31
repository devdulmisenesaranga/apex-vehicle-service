// src/hooks/useSupplier.js
import axiosInstance from "@/utils/axiosInstance";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./use-auth";

const key = ["supplier"];

export const useSupplier = () => {
  const queryClient = useQueryClient();
   const { user } = useAuth();

  const supplierQuery = useQuery({
    queryKey: key,
    queryFn: () =>
      axiosInstance.get("/loadReps.php").then((res) => res.data),
  });

  const addSupplierMutation = useMutation({
    mutationFn: (data) => axiosInstance.post("/addRep.php", {...data,userId:user?.id}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  const updateSupplierMutation = useMutation({
    mutationFn: ({ id, data }) =>
      axiosInstance.post(`/updateRep.php?id=${id}`, {...data,userId:user?.id}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  const deleteSupplierMutation = useMutation({
    mutationFn: (id) => axiosInstance.delete(`/services/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  return { supplierQuery, addSupplierMutation, updateSupplierMutation, deleteSupplierMutation };
};
