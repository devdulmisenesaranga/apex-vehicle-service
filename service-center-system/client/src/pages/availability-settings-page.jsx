import React, { useEffect, useState } from "react";
import { MainLayout } from "../layouts/main-layout";
import Notification from "@/components/CustomComponent/Notification";
import { useWeeklyHours } from "@/hooks/useWeeklyHours";

export default function AvailabilitySettings() {
  const [notification, setNotification] = useState(null);
  const [weeklyData, setWeeklyData] = useState([]);

  const { weeklyHoursQuery, updateWeeklyHourMutation } = useWeeklyHours();

  const hideNotification = () => setNotification(null);

  const handleUpdate = (id, open_time, close_time, is_closed) => {
    updateWeeklyHourMutation.mutate({ id, open_time, close_time, is_closed });
  };

  useEffect(() => {
    if (weeklyHoursQuery.data) {
      console.log("Weekly Hours:", weeklyHoursQuery.data.weekly_hours);
      // Initialize local state for editing
      setWeeklyData(weeklyHoursQuery.data.weekly_hours);
    }
  }, [weeklyHoursQuery.data]);

  useEffect(() => {
    if (updateWeeklyHourMutation.isSuccess) {
      setNotification({ type: "success", message: "Weekly hours updated!" });
    }
    if (updateWeeklyHourMutation.isError) {
      setNotification({ type: "error", message: "Failed to update weekly hours." });
    }
  }, [updateWeeklyHourMutation.isSuccess, updateWeeklyHourMutation.isError]);


  const handleTimeChange = (id, field, value) => {
    setWeeklyData((prev) =>
      prev.map((day) => (day.id === id ? { ...day, [field]: value } : day))
    );

    // Find the updated day and send to backend
    const updatedDay = weeklyData.find((day) => day.id === id);
    handleUpdate(
      id,
      field === "open_time" ? value : updatedDay.open_time,
      field === "close_time" ? value : updatedDay.close_time,
      updatedDay.is_closed
    );
  };

  const handleStatusChange = (id, value) => {
    setWeeklyData((prev) =>
      prev.map((day) =>
        day.id === id ? { ...day, is_closed: value === "Closed" ? 1 : 0 } : day
      )
    );

    // Find the updated day and send to backend
    const updatedDay = weeklyData.find((day) => day.id === id);
    handleUpdate(
      id,
      updatedDay.open_time,
      updatedDay.close_time,
      value === "Closed" ? 1 : 0
    );
  };


  return (
    <MainLayout title="Availability Settings">
      <div className="p-1 md:p-4 lg:p-6 pt-0">
        <div className="text-center md:text-left mb-4">
          <h1 className="text-2xl font-bold">Weekly Availability</h1>
          <p className="text-gray-600">
            Set the open and closed hours for each day
          </p>
        </div>

        {weeklyHoursQuery.isLoading && <p>Loading weekly hours...</p>}
        {weeklyHoursQuery.isError && <p>Error loading weekly hours</p>}

        {weeklyData.length > 0 && (
          <div className="overflow-x-auto border rounded-lg shadow-lg">
            <table className="min-w-full text-sm text-left">
              <thead className="bg-blue-100 text-gray-600">
                <tr>
                  <th className="px-4 py-3">Day</th>
                  <th className="px-4 py-3">Open Time</th>
                  <th className="px-4 py-3">Close Time</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {weeklyData.map((day) => (
                  <tr
                    key={day.id}
                    className="border-t hover:bg-gray-50"
                  >
                    <td className={`px-4 py-3 font-medium ${day.is_closed ? "text-red-600" : "text-black"}`}>{day.day_of_week}</td>

                    <td className="px-4 py-3">
                      <input
                        type="time"
                        value={day.open_time}
                        onChange={(e) =>
                          handleTimeChange(day.id, "open_time", e.target.value)
                        }
                        className="border rounded px-2 py-1 w-full"
                      />
                    </td>

                    <td className="px-4 py-3">
                      <input
                        type="time"
                        value={day.close_time}
                        onChange={(e) =>
                          handleTimeChange(day.id, "close_time", e.target.value)
                        }
                        className="border rounded px-2 py-1 w-full"
                      />
                    </td>

                    <td className="px-4 py-3">
                      <select
                        value={day.is_closed ? "Closed" : "Open"}
                        onChange={(e) => handleStatusChange(day.id, e.target.value)}
                        className={`border rounded px-2 py-1 w-full ${
                          day.is_closed ? "text-red-600" : "text-black"
                        }`}
                      >
                        <option value="Open">Open</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Notification notification={notification} onClose={hideNotification} />
      </div>
    </MainLayout>
  );
}
