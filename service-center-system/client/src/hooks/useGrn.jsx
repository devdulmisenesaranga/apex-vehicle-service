// src/hooks/useCustomer.js
import axiosInstance from "@/utils/axiosInstance";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./use-auth";

const key = ["grn"];

export const useGrn = () => {
  const queryClient = useQueryClient();
   const { user } = useAuth();

  const grnQuery = useQuery({
    queryKey: key,
    queryFn: () =>
      axiosInstance.get("/loadGRNs.php").then((res) => res.data),
  });

  const addGrnMutation = useMutation({
    mutationFn: (data) => axiosInstance.post("/addGRN.php", {...data,userId:user?.id}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  const updateGrnMutation = useMutation({
    mutationFn: ({ data }) =>
      axiosInstance.post(`/updateGRN.php`, {...data,userId:user?.id}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  const deleteGrnMutation = useMutation({
    mutationFn: (id) => axiosInstance.delete(`/deleteCustomer.php/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  return { grnQuery, addGrnMutation, updateGrnMutation, deleteGrnMutation };
};
