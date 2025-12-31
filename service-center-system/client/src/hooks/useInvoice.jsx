import axiosInstance from "@/utils/axiosInstance";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./use-auth";

const key = ["invoice"];

export const useInvoice = () => {
  const queryClient = useQueryClient();
   const { user } = useAuth();

  const invoiceQuery = useQuery({
    queryKey: key,
    queryFn: () =>
      axiosInstance.get("/loadInvoice.php").then((res) => res.data),
  });

  const addInvoiceMutation = useMutation({
    mutationFn: (data) => axiosInstance.post("/addInvoice.php", {...data,userId:user?.id}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  const updateInvoiceMutation = useMutation({
    mutationFn: ({ data }) =>
      axiosInstance.post(`/updateInvoice.php`, {...data,userId:user?.id}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  const deleteInvoiceMutation = useMutation({
    mutationFn: (id) => axiosInstance.delete(`/updateInvoice.php/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  return { invoiceQuery, addInvoiceMutation, updateInvoiceMutation, deleteInvoiceMutation };
};
