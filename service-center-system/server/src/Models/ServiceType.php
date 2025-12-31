<?php

// service type with db section

namespace Models;

use Helpers\databaseConnection;
use Helpers\commonFunctions;
use Models\Status;

class ServiceType
{
    public static function searchServiceTypes(): array
    {



        $quary = "SELECT st.ser_type_id, st.ser_type_name, st.ser_type_description, stp.ser_type_price_value, stp.ser_type_price_added_date FROM service_type st JOIN service_type_price stp ON st.ser_type_id = stp.service_type_ser_type_id WHERE st.status_status_id = ? AND stp.ser_type_price_added_date = ( SELECT MAX(stp2.ser_type_price_added_date) FROM service_type_price stp2 WHERE stp2.service_type_ser_type_id = st.ser_type_id ) ORDER BY st.ser_type_name ASC;";

        $resultSet = databaseConnection::executeQuery($quary, [1], 'i');

        $results = [];

        while ($row = $resultSet->fetch_assoc()) {
            $results[] = $row;
        }

        return [
            'status' => 'success',
            'message' => 'Service Type Loaded Successfully!',
            'data' => $results
        ];
    }

    public static function searchSpecificServiceTypes(int $ser_type_id): array
    {

        $quary = "SELECT * FROM service_type st JOIN service_type_price stp ON st.ser_type_id = stp.service_type_ser_type_id WHERE st.status_status_id = ? AND st.ser_type_id = ? AND stp.ser_type_price_added_date = ( SELECT MAX(stp2.ser_type_price_added_date) FROM service_type_price stp2 WHERE stp2.service_type_ser_type_id = st.ser_type_id ) ORDER BY st.ser_type_name ASC;";

        $resultSet = databaseConnection::executeQuery($quary, [1, $ser_type_id], 'ii');

        $results = [];

        while ($row = $resultSet->fetch_assoc()) {
            $results[] = $row;
        }

        return [
            'status' => 'success',
            'message' => 'Service Type Loaded Successfully!',
            'data' => $results
        ];
    }

    public static function insertServiceType(string $service_type_name, float $service_type_price, string $ser_type_description, int $user_id): array
    {

        $activeId = array_column(Status::searchStatus()['data'], 'status_id', 'status_name')['Active'] ?? null;

        $query1 = "INSERT INTO `service_type` (`ser_type_name`, `status_status_id`, `ser_type_description`) VALUES (?, ?, ?)";
        $resultSet1 = databaseConnection::executeQuery($query1, [$service_type_name, $activeId, $ser_type_description], 'sis');

        $service_type_id = $resultSet1['last_insert_id'];

        $query2 = "INSERT INTO `service_type_price` (`service_type_ser_type_id`, `ser_type_price_value`, `ser_type_price_added_date`) VALUES (?, ?, ?)";
        databaseConnection::executeQuery($query2, [$service_type_id, $service_type_price, commonFunctions::getCurrentDateTime()], 'ids');

        $newValue = json_encode([
            'ser_type_name' => $service_type_name,
            'ser_type_description' => $ser_type_description,
            'status_status_id' => $activeId,
            'ser_type_price_value' => $service_type_price
        ], JSON_UNESCAPED_UNICODE);

        Audit::insertAudit( $user_id, "ADD", "service_type", $service_type_id, "NULL", $newValue );

        return [
            'status' => 'success',
            'message' => 'Service Type Added Successfully!'
        ];
    }

    public static function updateServiceType(int $ser_type_id, string $service_type_name, float $service_type_price, string $ser_type_description, int $user_id): array
    {

        $oldServiceTypeData = self::searchSpecificServiceTypes($ser_type_id);
        $oldData = $oldServiceTypeData['data'][0] ?? null;

        if (!$oldData) {
            return [
                'status' => 'error',
                'message' => 'Service Type not found!'
            ];
        }


        $oldValues = [
            'ser_type_name' => $oldData['ser_type_name'],
            'ser_type_description' => $oldData['ser_type_description'],
            'ser_type_price_value' => $oldData['ser_type_price_value']
        ];

        $newValues = [
            'ser_type_name' => $service_type_name,
            'ser_type_description' => $ser_type_description,
            'ser_type_price_value' => $service_type_price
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

        $query1 = "UPDATE `service_type` SET `ser_type_name` = ?, `ser_type_description` = ? WHERE `ser_type_id` = ?";
        databaseConnection::executeQuery($query1, [$service_type_name, $ser_type_description, $ser_type_id], 'ssi');

        if (isset($changedNew['ser_type_price_value'])) {

            $query2 = "INSERT INTO `service_type_price` (`service_type_ser_type_id`, `ser_type_price_value`, `ser_type_price_added_date`) VALUES (?, ?, ?)";
            databaseConnection::executeQuery($query2, [$ser_type_id, $service_type_price, commonFunctions::getCurrentDateTime()], 'ids');
        }

        $oldValueStr = json_encode($changedOld, JSON_UNESCAPED_UNICODE);
        $newValueStr = json_encode($changedNew, JSON_UNESCAPED_UNICODE);

        Audit::insertAudit($user_id, "UPDATE", "service_type", $ser_type_id, $oldValueStr, $newValueStr);

        return [
            'status' => 'success',
            'message' => 'Service Type Updated Successfully!'
        ];
    }

    public static function deOrActiveServiceType(int $ser_type_id, int $status_status_id, int $user_id): array
    {

        $oldDataResult = self::searchSpecificServiceTypes($ser_type_id);
        $oldData = $oldDataResult['data'][0] ?? null;

        if (!$oldData) {
            return [
                'status' => 'error',
                'message' => 'Service Type not found!'
            ];
        }

        $oldStatusId = $oldData['status_status_id'];
        if ($oldStatusId == $status_status_id) {
            return [
                'status' => 'no-change',
                'message' => 'Service Type status is already the same.'
            ];
        }

        // $query = "DELETE FROM `company` WHERE `company_id` = ?;";
        $query = "UPDATE `service_type` SET `status_status_id` = ? WHERE `ser_type_id` = ?";
        databaseConnection::executeQuery($query, [$status_status_id, $ser_type_id], 'ii');

        $oldValue = "Status ID: {$oldStatusId}";
        $newValue = "Status ID: {$status_status_id}";

        Audit::insertAudit( $user_id, "UPDATE", "Service Type", $ser_type_id, $oldValue, $newValue );

        return [
            'status' => 'success',
            'message' => 'Service Type Status Change Successfully!'
        ];
    }

    public static function serviceTypeExistsByName(string $service_type_name): array
    {

        $query = "SELECT * FROM `service_type` WHERE `ser_type_name` = ? ; ";
        $resultSet = databaseConnection::executeQuery($query, [$service_type_name], 's');


        if ($resultSet->num_rows > 0) {

            while ($row = $resultSet->fetch_assoc()) {

                if ($row['ser_type_name'] === $service_type_name) {
                    return [
                        'status' => 'error',
                        'message' => 'Your Service Type Name is already Used!'
                    ];
                }
            }
        }

        return [
            'status' => 'success',
            'message' => 'no dublicate found!'
        ];
    }

    public static function serviceTypeExistsByDetails(string $service_type_name, float $ser_type_price_value): array
    {

        $query = "SELECT st.ser_type_id, st.ser_type_name, st.ser_type_description, stp.ser_type_price_value, stp.ser_type_price_added_date FROM service_type st JOIN service_type_price stp ON st.ser_type_id = stp.service_type_ser_type_id WHERE st.status_status_id = ? AND `ser_type_name` = ? AND `ser_type_price_value` = ? AND stp.ser_type_price_added_date = ( SELECT MAX(stp2.ser_type_price_added_date) FROM service_type_price stp2 WHERE stp2.service_type_ser_type_id = st.ser_type_id ) ORDER BY st.ser_type_name ASC ; ";
        $resultSet = databaseConnection::executeQuery($query, [1, $service_type_name, $ser_type_price_value], 'isd');


        if ($resultSet->num_rows > 0) {

            return [
                'status' => 'error',
                'message' => 'Your Service Type Name with Price is already Used!'
            ];
        }

        return [
            'status' => 'success',
            'message' => 'no dublicate found!'
        ];
    }

    public static function serviceTypeExistsByID(int $ser_type_id): array
    {

        $query = "SELECT * FROM `service_type` WHERE `ser_type_id` = ? ; ";
        $resultSet = databaseConnection::executeQuery($query, [$ser_type_id], 'i');

        if ($resultSet->num_rows > 0) {
            return [
                'status' => 'success',
                'message' => 'dublicate found!'
            ];
        }

        return [
            'status' => 'error',
            'message' => 'No Service Types was found!'
        ];
    }
}
