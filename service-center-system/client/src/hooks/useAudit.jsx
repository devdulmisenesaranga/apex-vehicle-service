import axiosInstance from "@/utils/axiosInstance";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const key = ["audit"];

export const useAudit = () => {
  const queryClient = useQueryClient();

  const auditQuery = useQuery({
    queryKey: key,
    queryFn: () =>
      axiosInstance.get("/loadAudit.php").then((res) => res.data),
  });


  return {
    auditQuery,
  };
};
