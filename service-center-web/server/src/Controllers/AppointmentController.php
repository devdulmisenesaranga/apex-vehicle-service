<?php

namespace Controllers;

use Services\AppointmentService;
use core\Request;
use Helpers\sendResponse;

class AppointmentController
{

    public static array $validStatuses = ['Pending', 'Approved', 'Rejected', 'Completed'];

    public function getAppointments()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        try {
            $appointmentService = new AppointmentService();
            $returnarry = $appointmentService->searchAppointments();

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
            $response->appointments_details = $returnarry['data'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    public function getAppointmentsForSpecificCustomer()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $customer_cus_id = $request['customer_cus_id'] ?? 0;

        if ($customer_cus_id == 0) {
            $response->message = "Customer ID is missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $appointmentService = new AppointmentService();
            $returnarry = $appointmentService->searchAppointmentsForSpecificCustomer($customer_cus_id);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
            $response->appointments_details = $returnarry['data'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    public function addAppointment()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $customer_name = $request['customer_name'] ?? '';
        $customer_mobile = $request['customer_mobile'] ?? '';
        $vehicle_nb = $request['vehicle_nb'] ?? '';
        $vehicle_type = $request['vehicle_type'] ?? '';
        $appointment_req_date = $request['appointment_req_date'] ?? '';
        $appointment_req_time = $request['appointment_req_time'] ?? '';
        $assigned_service_types = $request['assigned_service_types'] ?? null;
        $appointment_description = $request['appointment_description'] ?? '';
        $user_id = $request['user_id'] ?? 0;

        if (!$customer_name) {
            $response->message = "Customer Name is Empty!";
            return sendResponse::getResponse($response);
        }
        if (!$customer_mobile) {
            $response->message = "Customer Mobile is Empty!";
            return sendResponse::getResponse($response);
        }
        if (!$vehicle_nb) {
            $response->message = "Vehicle Number is Missing!";
            return sendResponse::getResponse($response);
        }
        if (!$appointment_req_date) {
            $response->message = "Appointment Requested Date is Missing!";
            return sendResponse::getResponse($response);
        }
        if (!$assigned_service_types) {
            $response->message = $assigned_service_types;
            return sendResponse::getResponse($response);
        }

        try {
            $appointmentService = new AppointmentService();
            $returnarry = $appointmentService->addAppointment( $customer_name, $customer_mobile, $vehicle_nb, $vehicle_type,  $appointment_req_date, $appointment_req_time, $assigned_service_types, $appointment_description , $user_id);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    public function updateAppointmentByAdmin()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $customer_name = $request['customer_name'] ?? '';
        $customer_mobile = $request['customer_mobile'] ?? '';
        $vehicle_nb = $request['vehicle_nb'] ?? '';
        $vehicle_type = $request['vehicle_type'] ?? '';
        $appointment_req_date = $request['appointment_req_date'] ?? '';
        $appointment_req_time = $request['appointment_req_time'] ?? '';
        $assigned_service_types = $request['assigned_service_types'] ?? null;
        $appointment_description = $request['appointment_description'] ?? '';
        $appointment_status = $request['appointment_status'] ?? '';
        $appointment_id = $request['appointment_id'] ?? 0;
        $user_id = $request['user_id'] ?? 0;

        if (!$customer_name) {
            $response->message = "Customer Name is Empty!";
            return sendResponse::getResponse($response);
        }
        if (!$customer_mobile) {
            $response->message = "Customer Mobile is Empty!";
            return sendResponse::getResponse($response);
        }
        if (!$vehicle_nb) {
            $response->message = "Vehicle Number is Missing!";
            return sendResponse::getResponse($response);
        }
        if (!$appointment_req_date) {
            $response->message = "Appointment Requested Date is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($appointment_status == '') {
            $response->message = "Appointment Status is Missing!";
            return sendResponse::getResponse($response);
        }
        if (!in_array($appointment_status, self::$validStatuses)) {
            $response->message = "Appointment Status is Not Valid!";
            return sendResponse::getResponse($response);
        }
        if (!$assigned_service_types) {
            $response->message = $assigned_service_types;
            return sendResponse::getResponse($response);
        }

        if ($appointment_id == 0) {
            $response->message = "Appointment ID is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "User ID is Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $appointmentService = new appointmentService();
            $returnarry = $appointmentService->updateAppointmentByAdmin(  $customer_name, $customer_mobile, $vehicle_nb, $vehicle_type,$appointment_req_date, $appointment_req_time, $assigned_service_types, $appointment_description, $appointment_status, $appointment_id,$user_id);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

    public function updateAppointmentStatus()
    {
        $response = new \stdClass();
        $response->status = "error";

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $response->message = "Invalid request method";
            return sendResponse::getResponse($response);
        }

        $request = Request::doInput();

        $appointment_status = $request['appointment_status'] ?? '';
        $appointment_id = $request['appointment_id'] ?? 0;
        $user_id = $request['user_id'] ?? 1;

        if ($appointment_status == '') {
            $response->message = "Appointment Status is Missing!";
            return sendResponse::getResponse($response);
        }
        if (!in_array($appointment_status, self::$validStatuses)) {
            $response->message = "Appointment Status is Not Valid!";
            return sendResponse::getResponse($response);
        }

        if ($appointment_id == 0) {
            $response->message = "Appointment ID is Missing!";
            return sendResponse::getResponse($response);
        }
        if ($user_id == 0) {
            $response->message = "User ID is Missing!";
            return sendResponse::getResponse($response);
        }

        try {
            $appointmentService = new AppointmentService();
            $returnarry = $appointmentService->updateAppointmentStatus($appointment_status, $appointment_id , $user_id);

            $response->status = $returnarry['status'];
            $response->message = $returnarry['message'];
        } catch (\Exception $e) {
            $response->message = $e->getMessage();
        }

        return sendResponse::getResponse($response);
    }

}

?>
