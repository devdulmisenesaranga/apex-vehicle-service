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

    public static function insertServiceType(string $service_type_name, float $service_type_price, string $ser_type_description): array
    {

        $activeId = array_column(Status::searchStatus()['data'], 'status_id', 'status_name')['Active'] ?? null;

        $lastInsertId = null;

        $query1 = "INSERT INTO `service_type` (`ser_type_name`,`status_status_id`,`ser_type_description`) VALUES (?,?,?)";
        $lastInsertId = databaseConnection::executeQuery($query1, [$service_type_name, $activeId , $ser_type_description], 'sis');

        $query2 = "INSERT INTO `service_type_price` (`service_type_ser_type_id`,`ser_type_price_value`,`ser_type_price_added_date`) VALUES (?, ? , ?)";
        databaseConnection::executeQuery($query2, [$lastInsertId, $service_type_price, commonFunctions::getCurrentDateTime()], 'ids');

        return [
            'status' => 'success',
            'message' => 'Service Type Added Successfully!'
        ];
    }

    public static function updateServiceType(int $ser_type_id, string $service_type_name, float $service_type_price, string $ser_type_description): array
    {

        $query1 = "UPDATE `service_type` SET `ser_type_name` = ? , `ser_type_description` = ? WHERE `ser_type_id` = ?";
        databaseConnection::executeQuery($query1, [$service_type_name, $ser_type_description, $ser_type_id], 'ssi');

        $query2 = "INSERT INTO `service_type_price` (`service_type_ser_type_id`,`ser_type_price_value`,`ser_type_price_added_date`) VALUES (?, ? , ?)";
        databaseConnection::executeQuery($query2, [$ser_type_id, $service_type_price, commonFunctions::getCurrentDateTime()], 'ids');

        return [
            'status' => 'success',
            'message' => 'Service Type Updated Successfully!'
        ];
    }

    public static function deOrActiveServiceType(int $ser_type_id, int $status_status_id): array
    {
        // $query = "DELETE FROM `company` WHERE `company_id` = ?;";
        $query = "UPDATE `service_type` SET `status_status_id` = ? WHERE `ser_type_id` = ?";
        databaseConnection::executeQuery($query, [$status_status_id, $ser_type_id], 'ii');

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

?>
