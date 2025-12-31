// src/hooks/useCustomer.js
import axiosInstance from "@/utils/axiosInstance";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./use-auth";

const key = ["customer"];

export const useCustomer = () => {
  const queryClient = useQueryClient();
   const { user } = useAuth();

  const customerQuery = useQuery({
    queryKey: key,
    queryFn: () =>
      axiosInstance.get("/loadCustomerswithVehicles.php").then((res) => res.data),
  });

  const addCustomerMutation = useMutation({
    mutationFn: (data) => axiosInstance.post("/addCustomer.php", {...data,userId:user?.id}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  const updateCustomerMutation = useMutation({
    mutationFn: ({ data }) =>
      axiosInstance.post(`/updateCustomer.php`, {...data,userId:user?.id}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  const deleteCustomerMutation = useMutation({
    mutationFn: (id) => axiosInstance.delete(`/deleteCustomer.php/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  return { customerQuery, addCustomerMutation, updateCustomerMutation, deleteCustomerMutation };
};
