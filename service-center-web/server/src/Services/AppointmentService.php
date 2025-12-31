<?php

namespace Services;

use Models\Appointment as ModelsAppointment;

class AppointmentService
{

    public function searchAppointments(): array
    {
        return ModelsAppointment::searchAppointments();
    }

    public function searchAppointmentsForSpecificCustomer(int $customer_cus_id): array
    {
        return ModelsAppointment::searchAppointmentsForSpecificCustomer($customer_cus_id);
    }

    public function addAppointment(string $customer_name, string $customer_mobile, string $vehicle_nb, string $vehicle_type, string $appointment_req_date, string $appointment_req_time, array $assigned_service_types, string $appointment_description, int $user_id): array
    {

        $response = ModelsAppointment::appointmentExistsByDetails($customer_name, $vehicle_nb, $appointment_req_date);

        if ($response['status'] === "error") {
            return $response;
        }

        return ModelsAppointment::insertAppointment($customer_name, $customer_mobile, $vehicle_nb, $vehicle_type, $appointment_req_date, $appointment_req_time, $assigned_service_types, $appointment_description, $user_id);
    }



    public function updateAppointmentByAdmin(string $customer_name, string $customer_mobile, string $vehicle_nb, string $vehicle_type, string $appointment_req_date, string $appointment_req_time, array $assigned_service_types, string $appointment_description, string $appointment_status, int $appointment_id, int $user_id): array
    {

        $response = ModelsAppointment::appointmentExistsByID($appointment_id);
        if ($response['status'] === "error") {
            return $response;
        }

        $response = ModelsAppointment::appointmentExistsByDetails($customer_name, $vehicle_nb, $appointment_req_date);

        if ($response['status'] === "error") {
            return $response;
        }

        return ModelsAppointment::updateAppointmentByAdmin($customer_name, $customer_mobile, $vehicle_nb, $vehicle_type,  $appointment_req_date, $appointment_req_time, $assigned_service_types, $appointment_description, $appointment_status, $appointment_id, $user_id);
    }

    public function updateAppointmentStatus(string $appointment_status, int $appointment_id, int $user_id): array
    {

        $response = ModelsAppointment::appointmentExistsByID($appointment_id);
        if ($response['status'] === "error") {
            return $response;
        }

        return ModelsAppointment::updateAppointmentStatus($appointment_status, $appointment_id, $user_id);
    }
}
