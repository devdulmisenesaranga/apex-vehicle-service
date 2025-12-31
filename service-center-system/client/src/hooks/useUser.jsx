import axiosInstance from "@/utils/axiosInstance";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./use-auth";

const key = ["user"];
const USER_PASWWORD = ["userPassword"];

export const useUser = () => {
  const queryClient = useQueryClient();6
   const { user } = useAuth();

  const userQuery = useQuery({
    queryKey: key,
    queryFn: () =>
      axiosInstance.get("/loadUsers.php").then((res) => res.data),
  });

  const addUserMutation = useMutation({
    mutationFn: (data) => axiosInstance.post("/addUser.php", {...data,admin_user_id:user?.id}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ data }) => axiosInstance.post(`/updateUser.php`, {...data,admin_user_id:user?.id}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

   const updateUserPasswordMutation = useMutation({
    mutationFn: ({ data }) => axiosInstance.post(`/updateUserPassword.php`, {...data,admin_user_id:user?.id}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: USER_PASWWORD }),
  });

  const deleteUserMutation = useMutation({
    mutationFn: (id) => axiosInstance.delete(`/user/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  return {
    userQuery,
    addUserMutation,
    updateUserMutation,
    deleteUserMutation,
    updateUserPasswordMutation
  };
};
