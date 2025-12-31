import axiosInstance from "@/utils/axiosInstance";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const key = ["appointment"];

export const useAppointment = () => {
  const queryClient = useQueryClient();

  const appointmentQuery = useQuery({
    queryKey: key,
    queryFn: () =>
      axiosInstance.get("/loadAppointments.php").then((res) => res.data),
  });

  const addAppointmentMutation = useMutation({
    mutationFn: (data) => axiosInstance.post("/addAppointment.php", data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

    const updateAppointmentMutation = useMutation({
    mutationFn: ({ data }) => axiosInstance.post(`/updateAppointmentStatus.php`, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  // const updateAppointmentMutation = useMutation({
  //   mutationFn: ({ data }) => axiosInstance.get(`/updateAppointmentStatus.php`, data),
  //   onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  // });

  const deleteAppointmentMutation = useMutation({
    mutationFn: (id) => axiosInstance.delete(`/appointment/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  return {
    appointmentQuery,
    addAppointmentMutation,
    updateAppointmentMutation,
    deleteAppointmentMutation,
  };
};
