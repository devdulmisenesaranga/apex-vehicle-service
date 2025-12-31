import axiosInstance from "@/utils/axiosInstance";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./use-auth";

const key = ["product"];
const STOCK_KEY = ["low-stock"];

export const useProduct = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const productQuery = useQuery({
    queryKey: key,
    queryFn: () =>
      axiosInstance.get("/loadModelswithStock.php").then((res) => res.data),
  });

  const stockLevelQuery = useQuery({
    queryKey: STOCK_KEY,
    queryFn: () =>
      axiosInstance.get("/loadStocksforLowQTY.php").then((res) => res.data),
  });

  const addProductMutation = useMutation({
    mutationFn: (data) =>
      axiosInstance.post("/addModel.php", { ...data, userId: user?.id }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  const updateProductMutation = useMutation({
    mutationFn: ({ id, data }) =>
      axiosInstance.post(`/updateModel.php?id=${id}`, {
        ...data,
        userId: user?.id,
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  const deleteProductMutation = useMutation({
    mutationFn: (id) => axiosInstance.delete(`/services/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  return {
    productQuery,
    stockLevelQuery,
    addProductMutation,
    updateProductMutation,
    deleteProductMutation,
  };
};
