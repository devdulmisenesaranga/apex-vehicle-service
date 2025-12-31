import axiosInstance from "@/utils/axiosInstance";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./use-auth";

const key = ["employe"];

export const useEmployee = () => {
  const queryClient = useQueryClient();
   const { user } = useAuth();

  const employeQuery = useQuery({
    queryKey: key,
    queryFn: () =>
      axiosInstance.get("/loadEmployees.php").then((res) => res.data),
  });

  const addEmployeMutation = useMutation({
    mutationFn: (data) => axiosInstance.post("/addEmployee.php", {...data,userId:user?.id}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  const updateEmployeMutation = useMutation({
    mutationFn: ({ data }) => axiosInstance.post(`/updateEmployee.php`, {...data,userId:user?.id}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  // const deleteEmployeeMutation = useMutation({
  //   mutationFn: (id) => axiosInstance.delete(`/employee/${id}`),
  //   onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  // });

  const deleteEmployeeMutation = useMutation({
  mutationFn: ({ emp_id, status_status_id }) =>
    axiosInstance.get("/deOrActiveEmployee.php", {
      params: {
        emp_id: emp_id,
        status_status_id: status_status_id,
        userId: user?.id,
      },
    }),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: key });
  },
});

  return {
    employeQuery,
    addEmployeMutation,
    updateEmployeMutation,
    deleteEmployeeMutation,
  };
};
