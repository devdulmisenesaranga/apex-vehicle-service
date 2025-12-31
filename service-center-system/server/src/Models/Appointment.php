<?php

namespace Models;

use Helpers\databaseConnection;
use Models\Audit;
use Exception;

class Appointment
{

    public static function searchAppointments(): array
    {

        $query1 = "SELECT * FROM `appointment_request` ; ";

        $resultSet1 = databaseConnection::executeQuery($query1);

        $results = [];

        while ($row1 = $resultSet1->fetch_assoc()) {

            $results[$row1['appointment_id']] = [
                'appointment_id' => $row1['appointment_id'],
                'customer_name' => $row1['customer_name'],
                'customer_mobile' => $row1['customer_mobile'],
                'vehicle_nb' => $row1['vehicle_nb'],
                'vehicle_type' => $row1['vehicle_type'],
                'appointment_req_date' => $row1['appointment_req_date'],
                'appointment_req_time' => $row1['appointment_req_time'],
                'appointment_description' => $row1['appointment_description'],
                'appointment_status' => $row1['appointment_status'],
                'appointment_req_at' => $row1['appointment_req_at'],
                'service_types' => []
            ];
        }

        $query2 = "SELECT st.ser_type_id, arhst.appointment_request_appointment_id, arhst.service_type_ser_type_id, st.ser_type_name, st.ser_type_description, stp.ser_type_price_value, stp.ser_type_price_added_date FROM  appointment_request_has_service_type arhst JOIN service_type st ON arhst.service_type_ser_type_id = st.ser_type_id  JOIN service_type_price stp ON st.ser_type_id = stp.service_type_ser_type_id WHERE st.status_status_id = ? AND stp.ser_type_price_added_date = ( SELECT MAX(stp2.ser_type_price_added_date) FROM service_type_price stp2 WHERE stp2.service_type_ser_type_id = st.ser_type_id ) ORDER BY st.ser_type_name ASC;";
        $resultSet2 = databaseConnection::executeQuery($query2, [1], 'i');

        while ($row2 = $resultSet2->fetch_assoc()) {
            $appointment_id = $row2['appointment_request_appointment_id'];
            if (isset($results[$appointment_id])) {

                $results[$appointment_id]['service_types'][] = [
                    'appointment_request_appointment_id' => $row2['appointment_request_appointment_id'],
                    'service_type_ser_type_id' => $row2['service_type_ser_type_id'],
                    'ser_type_id' => $row2['ser_type_id'],
                    'ser_type_name' => $row2['ser_type_name'],
                    'ser_type_description' => $row2['ser_type_description'],
                    'ser_type_price_value' => $row2['ser_type_price_value'],
                    'ser_type_price_added_date' => $row2['ser_type_price_added_date'],
                ];
            }
        }

        return [
            'status' => 'success',
            'message' => 'Appointments Loaded Successfully!',
            'data' => $results
        ];
    }

    public static function searchSpecificAppointments(int $appointment_id): array
    {

        $query1 = "SELECT * FROM `appointment_request` WHERE `appointment_id` = ? ; ";

        $resultSet1 = databaseConnection::executeQuery($query1, [$appointment_id], 'i');

        $results = [];

        while ($row1 = $resultSet1->fetch_assoc()) {

            $results[$row1['appointment_id']] = [
                'appointment_id' => $row1['appointment_id'],
                'customer_name' => $row1['customer_name'],
                'customer_mobile' => $row1['customer_mobile'],
                'vehicle_nb' => $row1['vehicle_nb'],
                'vehicle_type' => $row1['vehicle_type'],
                'appointment_req_date' => $row1['appointment_req_date'],
                'appointment_req_time' => $row1['appointment_req_time'],
                'appointment_description' => $row1['appointment_description'],
                'appointment_status' => $row1['appointment_status'],
                'appointment_req_at' => $row1['appointment_req_at'],
                'service_types' => []
            ];
        }

        $query2 = "SELECT st.ser_type_id, arhst.appointment_request_appointment_id, arhst.service_type_ser_type_id, st.ser_type_name, st.ser_type_description, stp.ser_type_price_value, stp.ser_type_price_added_date FROM  appointment_request_has_service_type arhst JOIN service_type st ON arhst.service_type_ser_type_id = st.ser_type_id  JOIN service_type_price stp ON st.ser_type_id = stp.service_type_ser_type_id WHERE st.status_status_id = ? AND stp.ser_type_price_added_date = ( SELECT MAX(stp2.ser_type_price_added_date) FROM service_type_price stp2 WHERE stp2.service_type_ser_type_id = st.ser_type_id ) ORDER BY st.ser_type_name ASC;";
        $resultSet2 = databaseConnection::executeQuery($query2, [1], 'i');

        while ($row2 = $resultSet2->fetch_assoc()) {
            $appointment_id = $row2['appointment_request_appointment_id'];
            if (isset($results[$appointment_id])) {

                $results[$appointment_id]['service_types'][] = [
                    'appointment_request_appointment_id' => $row2['appointment_request_appointment_id'],
                    'service_type_ser_type_id' => $row2['service_type_ser_type_id'],
                    'ser_type_id' => $row2['ser_type_id'],
                    'ser_type_name' => $row2['ser_type_name'],
                    'ser_type_description' => $row2['ser_type_description'],
                    'ser_type_price_value' => $row2['ser_type_price_value'],
                    'ser_type_price_added_date' => $row2['ser_type_price_added_date'],
                ];
            }
        }

        return [
            'status' => 'success',
            'message' => 'Appointments Loaded Successfully!',
            'data' => $results
        ];
    }

    public static function insertAppointment(string $customer_name, string $customer_mobile, string $vehicle_nb, string $vehicle_type, string $appointment_req_date, string $appointment_req_time, array $assigned_service_types, string $appointment_description, int $user_id): array
    {

        try {
            databaseConnection::beginTransaction();

            $query1 = "INSERT INTO `appointment_request` (`customer_name`, `customer_mobile`, `vehicle_nb`, `vehicle_type`, `appointment_req_date`, `appointment_req_time`, `appointment_description`) VALUES (?,?,?,?,?,?,?)";
            $resultSet1 = databaseConnection::executeQuery($query1, [$customer_name, $customer_mobile, $vehicle_nb, $vehicle_type, $appointment_req_date, $appointment_req_time, $appointment_description], 'sssssss');

            if (!$resultSet1['success']) {
                throw new Exception('Appointment not added!');
            }

            $appointment_id = $resultSet1['last_insert_id'];


            foreach ($assigned_service_types as $service_type_id) {
                $query2 = "INSERT INTO `appointment_request_has_service_type` (`appointment_request_appointment_id`, `service_type_ser_type_id`) VALUES (?, ?)";
                $resultSet2 = databaseConnection::executeQuery($query2, [$appointment_id, (int)$service_type_id], 'ii');

                if (!$resultSet2['success']) {
                    throw new Exception('Failed to link service types!');
                }
            }

            $appointmentData = ['appointment_id' => $appointment_id, 'customer_name' => $customer_name, 'customer_mobile' => $customer_mobile, 'vehicle_nb' => $vehicle_nb, 'vehicle_type' => $vehicle_type, 'appointment_req_date' => $appointment_req_date, 'appointment_req_time' => $appointment_req_time, 'appointment_description' => $appointment_description, 'service_types' => $assigned_service_types];

            $newValue = json_encode($appointmentData, JSON_UNESCAPED_UNICODE);

            Audit::insertAudit($user_id, "ADD", "appointment", (string)$appointment_id, "NULL", $newValue);

            databaseConnection::commit();

            return [
                'status' => 'success',
                'message' => 'Appointment added successfully!'
            ];
        } catch (Exception $e) {
            databaseConnection::rollback();
            return [
                'status' => 'error',
                'message' => $e->getMessage()
            ];
        }
    }


    public static function updateAppointmentByAdmin(string $customer_name, string $customer_mobile, string $vehicle_nb, string $vehicle_type, string $appointment_req_date, string $appointment_req_time, array $assigned_service_types, string $appointment_description, string $appointment_status, int $appointment_id, int $user_id): array
    {

        try {
            databaseConnection::beginTransaction();

            $oldAppointmentDataRes = self::searchSpecificAppointments($appointment_id);
            $oldData = $oldAppointmentDataRes['data'][$appointment_id] ?? null;

            if (!$oldData) {
                return [
                    'status' => 'error',
                    'message' => 'Appointment not found!'
                ];
            }

            $oldValues = [
                'customer_name' => $oldData['customer_name'],
                'customer_mobile' => $oldData['customer_mobile'],
                'vehicle_nb' => $oldData['vehicle_nb'],
                'vehicle_type' => $oldData['vehicle_type'],
                'appointment_req_date' => $oldData['appointment_req_date'],
                'appointment_req_time' => $oldData['appointment_req_time'],
                'appointment_description' => $oldData['appointment_description'],
                'appointment_status' => $oldData['appointment_status']
            ];

            $newValues = [
                'customer_name' => $customer_name,
                'customer_mobile' => $customer_mobile,
                'vehicle_nb' => $vehicle_nb,
                'vehicle_type' => $vehicle_type,
                'appointment_req_date' => $appointment_req_date,
                'appointment_req_time' => $appointment_req_time,
                'appointment_description' => $appointment_description,
                'appointment_status' => $appointment_status
            ];

            $changedOld = [];
            $changedNew = [];

            foreach ($newValues as $key => $newValue) {
                $oldValue = $oldValues[$key];
                if ($oldValue != $newValue) {
                    $changedOld[$key] = $oldValue;
                    $changedNew[$key] = $newValue;
                }
            }

            $query1 = "UPDATE `appointment_request` SET `customer_name` = ?, `customer_mobile` = ?, `vehicle_nb` = ?, `vehicle_type` = ?, `appointment_req_date` = ?, `appointment_req_time` = ?, `appointment_description` = ?, `appointment_status` = ? WHERE `appointment_id` = ?";
            $resultSet1 = databaseConnection::executeQuery($query1, [$customer_name, $customer_mobile, $vehicle_nb, $vehicle_type, $appointment_req_date, $appointment_req_time, $appointment_description, $appointment_status, $appointment_id], 'ssssssssi');

            if (!$resultSet1['success']) {
                throw new Exception('No Appointment rows Updated!');
            }

            $query2 = "DELETE FROM `appointment_request_has_service_type` WHERE `appointment_request_appointment_id` = ?";
            $resultSet2 = databaseConnection::executeQuery($query2, [$appointment_id], 'i');

            if (!$resultSet2['success']) {
                throw new Exception('No appointment_request_has_service_type rows Deleted!');
            }

            foreach ($assigned_service_types as $assigned_service_type) {

                $query3 = "INSERT INTO `appointment_request_has_service_type` (`appointment_request_appointment_id`,`service_type_ser_type_id`) VALUES (?,?)";
                $resultSet3 = databaseConnection::executeQuery($query3, [$appointment_id, (int)$assigned_service_type], 'ii');

                if (!$resultSet3['success']) {
                    throw new Exception('No appointment_request_has_service_type rows Added!');
                }
            }

            if (!empty($changedOld)) {

                Audit::insertAudit($user_id, "UPDATE", "appointment_request", $appointment_id, json_encode($changedOld, JSON_UNESCAPED_UNICODE), json_encode($changedNew, JSON_UNESCAPED_UNICODE));
            }

            databaseConnection::commit();

            return [
                'status' => 'success',
                'message' => 'Appointment Updated by Admin Successfully!'
            ];
        } catch (Exception $e) {
            databaseConnection::rollback();
            return [
                'status' => 'error',
                'message' => $e->getMessage()
            ];
        }
    }

    public static function updateAppointmentStatus(string $appointment_status, int $appointment_id, int $user_id): array
    {

        $oldAppointmentData = self::searchSpecificAppointments($appointment_id);
        $oldStatus = $oldAppointmentData['data'][$appointment_id]['appointment_status'] ?? null;


        if ($oldStatus === null) {
            return [
                'status' => 'error',
                'message' => 'Appointment not found!'
            ];
        }

        if ($oldStatus === $appointment_status) {
            return [
                'status' => 'no-change',
                'message' => 'Appointment status is already the same.'
            ];
        }

        $query = "UPDATE `appointment_request` SET `appointment_status` = ? WHERE `appointment_id` = ?";
        databaseConnection::executeQuery($query, [$appointment_status, $appointment_id], 'si');

        $oldValueStr = "Status: {$oldStatus}";
        $newValueStr = "Status: {$appointment_status}";

        Audit::insertAudit( $user_id, "UPDATE", "appointment_request", (string)$appointment_id, $oldValueStr, $newValueStr );

        return [
            'status' => 'success',
            'message' => 'Appointment Status Changed Successfully!'
        ];
    }

    public static function appointmentExistsByDetails(string $customer_name, string $vehicle_nb, string $appointment_req_date): array
    {

        $query = "SELECT * FROM `appointment_request` WHERE `customer_name` = ? AND `vehicle_nb` = ? AND `appointment_req_date` = ? ; ";
        $resultSet = databaseConnection::executeQuery($query, [$customer_name, $vehicle_nb, $appointment_req_date], 'sss');


        if ($resultSet->num_rows > 0) {

            return [
                'status' => 'error',
                'message' => 'Your Appointment is already Scheduled!'
            ];
        }

        return [
            'status' => 'success',
            'message' => 'no dublicate found!'
        ];
    }

    public static function appointmentExistsByID(int $appointment_id): array
    {

        $query = "SELECT * FROM `appointment_request` WHERE `appointment_id` = ? ; ";
        $resultSet = databaseConnection::executeQuery($query, [$appointment_id], 'i');

        if ($resultSet->num_rows > 0) {
            return [
                'status' => 'success',
                'message' => 'dublicate found!'
            ];
        }

        return [
            'status' => 'error',
            'message' => 'No Scheduled Appointments found!'
        ];
    }
}
