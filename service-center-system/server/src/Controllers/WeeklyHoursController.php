<?php

namespace Controllers;

use Services\WeeklyHoursService;
use Helpers\sendResponse;

class WeeklyHoursController
{
    public function getWeeklyHours()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        try {
            $service = new WeeklyHoursService();
            $hours = $service->getWeeklyHours();

            $response->status = "success";
            $response->message = "Weekly hours loaded successfully!";
            $response->weekly_hours = $hours;
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    public function updateWeeklyHours()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $data = json_decode(file_get_contents("php://input"), true);

        if (!isset($data['id'], $data['open_time'], $data['close_time'], $data['is_closed'])) {
            $response->message = "Missing required fields";
            return sendResponse::getResponse($response);
        }

        try {
            $service = new WeeklyHoursService();
            $updated = $service->updateWeeklyHours($data['id'], $data['open_time'], $data['close_time'], $data['is_closed']);

            if ($updated) {
                $response->status = "success";
                $response->message = "Weekly hours updated successfully!";
            } else {
                $response->status = "warning";
                $response->message = "No changes made";
            }
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

}
