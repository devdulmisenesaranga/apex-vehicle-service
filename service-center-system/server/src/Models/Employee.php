<?php

namespace Models;

use Helpers\databaseConnection;
use Models\Status;
use Helpers\commonFunctions;

class Employee
{

    public static function searchEmployees(): array
    {

        $quary = "SELECT * FROM `employee` JOIN `status` ON `status`.`status_id` = `employee`.`status_status_id` WHERE employee.status_status_id = ? ; ";

        $resultSet = databaseConnection::executeQuery($quary, [1], 'i');


        $results = [];

        while ($row = $resultSet->fetch_assoc()) {

            $results[] = $row;
        }

        return [
            'status' => 'success',
            'message' => 'Employees Loaded Successfully!',
            'data' => $results
        ];
    }

    public static function searchSpecificEmployees(int $emp_id): array
    {

        $quary = "SELECT * FROM `employee` JOIN `status` ON `status`.`status_id` = `employee`.`status_status_id` WHERE `employee`.`emp_id` = ? ; ";

        $resultSet = databaseConnection::executeQuery($quary, [$emp_id], 'i');

        $results = [];

        while ($row = $resultSet->fetch_assoc()) {

            $results[] = $row;
        }

        return [
            'status' => 'success',
            'message' => 'Employees Loaded Successfully!',
            'data' => $results
        ];
    }

    public static function insertEmployee(string $emp_name, string $emp_nic, string $emp_email, string $emp_mobile, string $emp_address, string $emp_description, int $user_id): array
    {

        $activeId = array_column(Status::searchStatus()['data'], 'status_id', 'status_name')['Active'] ?? null;

        $query = "INSERT INTO `employee` (`emp_name`,`emp_nic`,`emp_email`,`emp_mobile`,`emp_reg_date`,`emp_address`,`emp_description`,`status_status_id`) VALUES (?,?,?,?,?,?,?,?)";
        $resultSet = databaseConnection::executeQuery($query, [$emp_name, $emp_nic, $emp_email, $emp_mobile, commonFunctions::getCurrentDateTime(), $emp_address, $emp_description, $activeId], 'sssssssi');

        Audit::insertAudit($user_id, "ADD", "Employee", $resultSet['last_insert_id'], "NULL", "Employee Name: {$emp_name}, Employee NIC: {$emp_nic}, Employee Email: {$emp_email}, Employee Mobile: {$emp_mobile}, Employee Address: {$emp_address}, Employee Description: {$emp_description}");

        return [
            'status' => 'success',
            'message' => 'Employee Added Successfully!'
        ];
    }

    public static function updateEmployee(string $emp_name, string $emp_nic, string $emp_email, string $emp_mobile, string $emp_address, string $emp_description, int $status_status_id, int $emp_id, int $user_id): array
    {

        $oldEmployeeData = self::searchSpecificEmployees($emp_id);
        $oldData = $oldEmployeeData['data'][0] ?? null;

        if (!$oldData) {
            return [
                'status' => 'error',
                'message' => 'Employee not found!'
            ];
        }

        $oldValues = [
            'emp_name' => $oldData['emp_name'],
            'emp_nic' => $oldData['emp_nic'],
            'emp_email' => $oldData['emp_email'],
            'emp_mobile' => $oldData['emp_mobile'],
            'emp_address' => $oldData['emp_address'],
            'emp_description' => $oldData['emp_description'],
            'status_status_id' => $oldData['status_status_id']
        ];

        $newValues = [
            'emp_name' => $emp_name,
            'emp_nic' => $emp_nic,
            'emp_email' => $emp_email,
            'emp_mobile' => $emp_mobile,
            'emp_address' => $emp_address,
            'emp_description' => $emp_description,
            'status_status_id' => $status_status_id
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

        if (empty($changedOld)) {
            return [
                'status' => 'no-change',
                'message' => 'No fields were changed.'
            ];
        }

        $query = "UPDATE `employee` SET `emp_name` = ?, `emp_nic` = ?, `emp_email` = ?, `emp_mobile` = ?, `emp_address` = ?, `emp_description` = ?, `status_status_id` = ? WHERE `emp_id` = ?";
        databaseConnection::executeQuery($query, [$emp_name, $emp_nic, $emp_email, $emp_mobile, $emp_address, $emp_description, $status_status_id, $emp_id], 'ssssssii');

        $oldValueStr = json_encode($changedOld, JSON_UNESCAPED_UNICODE);
        $newValueStr = json_encode($changedNew, JSON_UNESCAPED_UNICODE);

        Audit::insertAudit($user_id, "UPDATE", "employee", $emp_id, $oldValueStr, $newValueStr);

        return [
            'status' => 'success',
            'message' => 'Employee Updated Successfully!'
        ];
    }

    public static function deOrActiveEmployee(int $emp_id, int $status_status_id, int $user_id): array
    {

        $oldEmployeeData = self::searchSpecificEmployees($emp_id);
        $oldData = $oldEmployeeData['data'][0] ?? null;

        if (!$oldData) {
            return [
                'status' => 'error',
                'message' => 'Employee not found!'
            ];
        }

        $oldStatusId = $oldData['status_status_id'];
        if ($oldStatusId == $status_status_id) {
            return [
                'status' => 'no-change',
                'message' => 'Employee status is already the same.'
            ];
        }

        $query = "UPDATE `employee` SET `status_status_id` = ? WHERE `emp_id` = ?";
        databaseConnection::executeQuery($query, [$status_status_id, $emp_id], 'ii');

        $oldValue = "Status ID: {$oldStatusId}";
        $newValue = "Status ID: {$status_status_id}";

        Audit::insertAudit($user_id, "UPDATE", "Employee", $emp_id, $oldValue, $newValue);

        return [
            'status' => 'success',
            'message' => 'Employee Status Change Successfully!'
        ];
    }

    public static function employeeExistsByDetails(string $emp_nic, string $emp_email, string $emp_mobile, int $emp_id): array
    {

        if ($emp_id == 0) {
            $query = "SELECT * FROM `employee` WHERE `emp_nic` = ? OR `emp_email` = ? OR `emp_mobile` = ? ; ";
            $resultSet = databaseConnection::executeQuery($query, [$emp_nic, $emp_email, $emp_mobile], 'sss');
        } else {
            $query = "SELECT * FROM `employee` WHERE (`emp_nic` = ? OR `emp_email` = ? OR `emp_mobile` = ?) AND `emp_id`!=? ; ";
            $resultSet = databaseConnection::executeQuery($query, [$emp_nic, $emp_email, $emp_mobile, $emp_id], 'sssi');
        }

        if ($resultSet->num_rows > 0) {

            while ($row = $resultSet->fetch_assoc()) {

                if ($row['emp_nic'] === $emp_nic) {
                    return [
                        'status' => 'error',
                        'message' => 'Your NIC is already Used!'
                    ];
                }

                if ($row['emp_email'] === $emp_email) {
                    return [
                        'status' => 'error',
                        'message' => 'Your Email is already Used!'
                    ];
                }

                if ($row['emp_mobile'] === $emp_mobile) {
                    return [
                        'status' => 'error',
                        'message' => 'Your Mobile is already Used!'
                    ];
                }
            }
        }

        return [
            'status' => 'success',
            'message' => 'no dublicate found!'
        ];
    }

    public static function employeeExistsByID(int $emp_id): array
    {

        $query = "SELECT * FROM `employee` WHERE `emp_id` = ? ; ";
        $resultSet = databaseConnection::executeQuery($query, [$emp_id], 'i');

        if ($resultSet->num_rows > 0) {
            return [
                'status' => 'success',
                'message' => 'dublicate found!'
            ];
        }

        return [
            'status' => 'error',
            'message' => 'No Registered Employee found!'
        ];
    }
}
