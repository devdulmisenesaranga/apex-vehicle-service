<?php

namespace Controllers;

use Services\VehicleService;
use core\Request;
use Helpers\sendResponse;

class VehicleController
{

    public function getVehicles()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        try {
            $vehicleService = new VehicleService();
            $returnarry = $vehicleService->searchVehicles();

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
            $response->vehicle_details = $returnarry['data'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    //need to check image section
    public function addVehicle()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $model_model_id = $request['model_model_id'] ?? 0;
        $vehi_model_nb = $request['vehi_model_nb'] ?? null;
        $vehi_year = $request['vehi_year'] ?? '';
        $status_status_id = 1;
        $customer_cus_id = $request['customer_cus_id'] ?? 0;
        $vehi_image1 = $request['vehi_image1'] ?? '';
        $vehi_desc = $request['vehi_desc'] ?? '';
        $user_id = $request['userId'] ?? 0;

        if ($model_model_id == 0) {
            $response->message = "Please, Select Model!";
            return sendResponse::getResponse($response);
        }
        if (!$vehi_model_nb) {
            $response->message = "Vehicle Number is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($customer_cus_id == 0) {
            $response->message = "Please, Select Customer!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "User ID is Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $vehicleService = new VehicleService();
            $returnarry = $vehicleService->addVehicle($model_model_id, $vehi_model_nb, $vehi_year, $status_status_id, $customer_cus_id, $vehi_image1, $vehi_desc , $user_id );

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    //need to check image section
    public function updateVehicle()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $model_model_id = $request['model_model_id'] ?? 0;
        $vehi_model_nb = $request['vehi_model_nb'] ?? "";
        $vehi_year = $request['vehi_year'] ?? '';
        $status_status_id = $request['status_status_id'] ?? 1;;
        $customer_cus_id = $request['customer_cus_id'] ?? 0;
        $vehi_image1 = $request['vehi_image1'] ?? '';
        $vehi_desc = $request['vehi_desc'] ?? '';
        $vehi_id = $request['vehi_id'] ?? 0;
        $user_id = $request['userId'] ?? 0;

        if ($model_model_id == 0) {
            $response->message = "Please, Select Model!";
            return sendResponse::getResponse($response);
        }
        if (!$vehi_model_nb) {
            $response->message = "Vehicle Number is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($status_status_id == 0) {
            $response->message = "Please, Select Status!";
            return sendResponse::getResponse($response);
        }
        if ($customer_cus_id == 0) {
            $response->message = "Please, Select Customer!";
            return sendResponse::getResponse($response);
        }
        if ($vehi_id == 0) {
            $response->message = "Vehicle ID is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "Logged User ID Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $vehicleService = new VehicleService();
            $returnarry = $vehicleService->updateVehicle($model_model_id, $vehi_model_nb, $vehi_year, $status_status_id, $customer_cus_id, $vehi_image1, $vehi_desc, $vehi_id , $user_id);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }


    public function deleteVehicle()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doGet(['vehi_id', 'userId' ]);

        $vehi_id = $request['vehi_id'] ?? 0;
        $user_id = $request['userId'] ?? 0;

        if ($vehi_id == 0) {
            $response->message = "Vehicle ID is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "Logged User ID Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $vehicleService = new VehicleService();
            $returnarry = $vehicleService->deleteVehicle($vehi_id , $user_id);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }
}
