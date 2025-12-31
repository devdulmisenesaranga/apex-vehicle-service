<?php

namespace Controllers;

use Services\EmployeeService;
use core\Request;
use Helpers\sendResponse;

class EmployeeController
{
    public function getEmployees()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        try {
            $userService = new EmployeeService();
            $returnarry = $userService->searchEmployees();

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
            $response->employee_details = $returnarry['data'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    public function addEmployee()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $emp_name = $request['empName'] ?? '';
        $emp_nic = $request['empNic'] ?? '';
        $emp_email = $request['empEmail'] ?? '';
        $emp_mobile = $request['empMobile'] ?? '';
        $emp_address = $request['empAddress'] ?? '';
        $emp_description = $request['empDescription'] ?? '';
        $user_id = $request['userId'] ?? 0;

        if (!$emp_name) {
            $response->message = "Employee Name is Missing!";
            return sendResponse::getResponse($response);
        }
        if (!$emp_nic) {
            $response->message = "Employee NIC is Missing!";
            return sendResponse::getResponse($response);
        }
        // if (!$emp_email) {
        //     $response->message = "Employee Email is Missing!";
        //     return sendResponse::getResponse($response);
        // }
        if (!$emp_mobile) {
            $response->message = "Employee Mobile is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "User ID is Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $userService = new EmployeeService();
            $returnarry = $userService->addEmployee($emp_name, $emp_nic, $emp_email, $emp_mobile, $emp_address, $emp_description, $user_id);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    public function updateEmployee()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $emp_name = $request['empName'] ?? '';
        $emp_nic = $request['empNic'] ?? '';
        $emp_email = $request['empEmail'] ?? '';
        $emp_mobile = $request['empMobile'] ?? '';
        $emp_address = $request['empAddress'] ?? '';
        $emp_description = $request['empDescription'] ?? '';
        $status_status_id = $request['status_status_id'] ?? 1;
        $emp_id = $request['empId'] ?? 0;
        $user_id = $request['userId'] ?? 0;

        if (!$emp_name) {
            $response->message = "Employee Name is Missing!";
            return sendResponse::getResponse($response);
        }
        if (!$emp_nic) {
            $response->message = "Employee NIC is Missing!";
            return sendResponse::getResponse($response);
        }
        // if (!$emp_email) {
        //     $response->message = "Employee Email is Missing!";
        //     return sendResponse::getResponse($response);
        // }
        if (!$emp_mobile) {
            $response->message = "Employee Mobile is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($status_status_id == 0) {
            $response->message = "Status ID is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($emp_id == 0) {
            $response->message = "Employee ID is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "Logged User ID Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $userService = new EmployeeService();
            $returnarry = $userService->updateEmployee($emp_name, $emp_nic, $emp_email, $emp_mobile, $emp_address, $emp_description, $status_status_id, $emp_id , $user_id);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }



    public function deOrActiveEmployee()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doGet(['status_status_id', 'emp_id' , 'userId']);

        $status_status_id = $request['status_status_id'] ?? 0;
        $emp_id = $request['emp_id'] ?? 0;
        $user_id = $request['userId'] ?? 0;

        if ($status_status_id == 0) {
            $response->message = "Status ID is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($emp_id == 0) {
            $response->message = "Employee ID is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "Logged User ID Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $userService = new EmployeeService();
            $returnarry = $userService->deOrActiveEmployee($emp_id, $status_status_id , $user_id);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }
}
