<?php

namespace Controllers;

use Services\CustomerService;
use core\Request;
use Helpers\sendResponse;

class CustomerController
{
    public function getCustomerswithVehicles()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        try {
            $customerService = new CustomerService();
            $returnarry = $customerService->searchCustomerswithVehicles();

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
            $response->customer_details = $returnarry['data'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    public function getCustomer()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        try {
            $customerService = new CustomerService();
            $returnarry = $customerService->searchCustomers();

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
            $response->customer_details = $returnarry['data'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    public function addCustomer()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $cus_name = $request['name'] ?? null;
        $cus_email = $request['email'] ?? '';
        $cus_mobile = $request['phone'] ?? null;
        $cus_note = $request['description'] ?? '';
        $user_id = $request['userId'] ?? 0;

        if ($user_id == 0) {
            $response->message = "Logged User ID Missing!";
            return sendResponse::getResponse($response);
        }

        if (!$cus_name) {
            $response->message = "Customer Name is Missing!";
            return sendResponse::getResponse($response);
        }
        if (!$cus_mobile) {
            $response->message = "Customer Mobile is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "Logged User ID Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $customerService = new CustomerService();
            $returnarry = $customerService->addCustomer($cus_name, $cus_email, $cus_mobile, $cus_note, $user_id);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    public function updateCustomer()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $cus_id = $request['cus_id'] ?? 0;
        $cus_name = $request['cus_name'] ?? null;
        $cus_email = $request['cus_email'] ?? '';
        $cus_mobile = $request['cus_mobile'] ?? null;
        $cus_note = $request['cus_note'] ?? '';
        $user_id = $request['userId'] ?? 0;

        if ($cus_id == 0) {
            $response->message = "Customer ID is Missing!";
            return sendResponse::getResponse($response);
        }
        if (!$cus_name) {
            $response->message = "Customer Name is Missing!";
            return sendResponse::getResponse($response);
        }
        if (!$cus_mobile) {
            $response->message = "Customer Mobile is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "Logged User ID Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $customerService = new CustomerService();
            $returnarry = $customerService->updateCustomer($cus_id, $cus_name, $cus_email, $cus_mobile, $cus_note , $user_id);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    public function deleteCustomer()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doGet(['cus_id']);

        $cus_id = $request['cus_id'] ?? 0;

        if ($cus_id == 0) {
            $response->message = "Customer ID is Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $customerService = new CustomerService();
            $returnarry = $customerService->deleteCustomer($cus_id);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }
}
