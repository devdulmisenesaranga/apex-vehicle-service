// import axiosInstance from "@/utils/axiosInstance";
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

// const key = ["chat"];

// export const useChat = (customerId) => {
//   const queryClient = useQueryClient();

//   // Fetch chat messages for a specific customer
//   const chatQuery = useQuery({
//     queryKey: [...key, customerId],
//     queryFn: () =>
//       axiosInstance
//         .get("/chat/getChatMessages.php", { params: { customer_id: customerId } })
//         .then((res) => res.data),
//     enabled: !!customerId,
//   });

//   // Send a new chat message
//   const sendMessageMutation = useMutation({
//     mutationFn: (message) =>
//       axiosInstance.post("/chat/addChatMessage.php", {
//         customer_id: customerId,
//         sender: "user",
//         message,
//       }),
//     onSuccess: () => queryClient.invalidateQueries({ queryKey: [...key, customerId] }),
//   });

//   return { chatQuery, sendMessageMutation };
// };
