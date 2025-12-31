// src/hooks/useServices.js
import axiosInstance from "@/utils/axiosInstance";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./use-auth";

const key = ["services"];

export const useServices = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const servicesQuery = useQuery({
    queryKey: key,
    queryFn: () =>
      axiosInstance.get("/loadServiceTypes.php").then((res) => res.data),
  });

  const addServiceMutation = useMutation({
    mutationFn: (data) =>
      axiosInstance.post("/addServiceType.php", { ...data, userId: user?.id }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  const updateServiceMutation = useMutation({
    mutationFn: ({ id, data }) =>
      axiosInstance.post(`/updateServiceType.php?id=${id}`, {
        ...data,
        userId: user?.id,
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  const deleteServiceMutation = useMutation({
    mutationFn: ({ ser_type_id, status_status_id }) =>
      axiosInstance.get("/deOrActiveServiceType.php", {
        params: {
          ser_type_id: ser_type_id,
          status_status_id: status_status_id,
          userId: user?.id,
        },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: key });
    },
  });

  return {
    servicesQuery,
    addServiceMutation,
    updateServiceMutation,
    deleteServiceMutation,
  };
};
