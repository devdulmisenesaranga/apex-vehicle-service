import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

// Mock API functions
const fetchInventory = async () => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  return {
    inventory_details: [
      {
        item_id: "1",
        item_name: "Service Tool Kit",
        item_code: "STK001",
        category: "Tools",
        quantity: 25,
        unit_price: 1500.00,
        reorder_level: 10,
        supplier: "Tool Suppliers Ltd",
        description: "Complete service tool kit",
        barcode: "1234567890123",
      },
      {
        item_id: "2",
        item_name: "Electronic Multimeter",
        item_code: "EM001",
        category: "Electronics",
        quantity: 8,
        unit_price: 2500.00,
        reorder_level: 5,
        supplier: "Electronic Parts Co",
        description: "Digital multimeter for diagnostics",
        barcode: "1234567890124",
      },
      {
        item_id: "3",
        item_name: "Office Chair",
        item_code: "OC001",
        category: "Furniture",
        quantity: 0,
        unit_price: 8500.00,
        reorder_level: 3,
        supplier: "Furniture World",
        description: "Ergonomic office chair",
        barcode: "1234567890125",
      },
    ]
  };
};

const addInventoryItem = async (data) => {
  await new Promise(resolve => setTimeout(resolve, 500));
  return { success: true, data };
};

const updateInventoryItem = async ({ id, data }) => {
  await new Promise(resolve => setTimeout(resolve, 500));
  return { success: true, id, data };
};

const deleteInventoryItem = async (id) => {
  await new Promise(resolve => setTimeout(resolve, 500));
  return { success: true, id };
};

export const useInventory = () => {
  const queryClient = useQueryClient();

  const inventoryQuery = useQuery({
    queryKey: ["inventory"],
    queryFn: fetchInventory,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const addInventoryMutation = useMutation({
    mutationFn: addInventoryItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
    },
  });

  const updateInventoryMutation = useMutation({
    mutationFn: updateInventoryItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
    },
  });

  const deleteInventoryMutation = useMutation({
    mutationFn: deleteInventoryItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
    },
  });

  return {
    inventoryQuery,
    addInventoryMutation,
    updateInventoryMutation,
    deleteInventoryMutation,
  };
};