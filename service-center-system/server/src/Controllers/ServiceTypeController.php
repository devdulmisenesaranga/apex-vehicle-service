<?php

namespace Controllers;

use Services\ServiceTypeService;
use core\Request;
use Helpers\sendResponse;

class ServiceTypeController
{

    public function getServiceTypes()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        try {
            $serviceTypeService = new ServiceTypeService();
            $returnarry = $serviceTypeService->searchServiceTypes();

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
            $response->servicetype_details = $returnarry['data'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }


    public function addServiceType()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $ser_type_name = $request['serviceName'] ?? null;
        $service_type_price = $request['servicePrice'] ?? 0.00;
        $ser_type_description = $request['serviceDescription'] ?? '';
        $user_id = $request['userId'] ?? 0;

        if (!$ser_type_name) {
            $response->message = "Service Type is Missing!  '{$ser_type_name}'";
            return sendResponse::getResponse($response);
        }
        if ($service_type_price == 0.00) {
            $response->message = "Please, Enter Service Type Price!";
            return sendResponse::getResponse($response);
        }
        if (!$service_type_price) {
            $response->message = "Please, Enter Service Type Price!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "Logged User ID Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $serviceTypeService = new ServiceTypeService();
            $returnarry = $serviceTypeService->addServiceType($ser_type_name, $service_type_price , $ser_type_description , $user_id );

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    public function updateServiceType()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $id = $_GET['id'] ?? 0;
        
        $ser_type_id = $id;
        $service_type_name = $request['serviceName'] ?? null;
        $service_type_price = $request['servicePrice'] ?? 0.00;
        $ser_type_description = $request['serviceDescription'] ?? '';
        $user_id = $request['userId'] ?? 0;

        if ($ser_type_id == 0) {
            $response->message = "ServiceType ID is Missing!";
            return sendResponse::getResponse($response);
        }
        if (!$service_type_name) {
            $response->message = "Service Type is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($service_type_price == 0.00) {
            $response->message = "Please, Enter Service Type Price!";
            return sendResponse::getResponse($response);
        }
        if (!$service_type_price) {
            $response->message = "Please, Enter Service Type Price!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "Logged User ID Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $serviceTypeService = new ServiceTypeService();
            $returnarry = $serviceTypeService->updateServiceType( $ser_type_id ,  $service_type_name,  $service_type_price , $ser_type_description , $user_id);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    public function deOrActiveServiceType()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doGet(['ser_type_id', 'status_status_id', 'userId']);

        $ser_type_id = $request['ser_type_id'] ?? 0;
        $status_status_id = $request['status_status_id'] ?? 0;
        $user_id = $request['userId'] ?? 0;


        if ($ser_type_id == 0) {
            $response->message = "ServiceType ID is Missing! ID is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($status_status_id == 0) {
            $response->message = "Please, Select Service Type Status!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "Logged User ID Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $serviceTypeService = new ServiceTypeService();
            $returnarry = $serviceTypeService->deOrActiveServiceType( $ser_type_id , $status_status_id , $user_id);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);

    }

}

?>