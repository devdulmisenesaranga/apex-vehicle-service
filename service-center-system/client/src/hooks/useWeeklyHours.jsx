import axiosInstance from "@/utils/axiosInstance";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const key = ["weeklyHours"];

export const useWeeklyHours = () => {
  const queryClient = useQueryClient();

  // Fetch all weekly hours
  const weeklyHoursQuery = useQuery({
    queryKey: key,
    queryFn: () =>
      axiosInstance.get("/load_weekly_hours.php").then((res) => res.data),
  });

  // Update a single day's hours
  const updateWeeklyHourMutation = useMutation({
    mutationFn: (data) =>
      axiosInstance.post("/update_weekly_hours.php", data), // You will create this endpoint
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  return {
    weeklyHoursQuery,
    updateWeeklyHourMutation,
  };
};
