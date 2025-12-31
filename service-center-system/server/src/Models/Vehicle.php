<?php

// Vehicle with db section

namespace Models;

use Helpers\databaseConnection;
use Helpers\commonFunctions;

class Vehicle
{

    public static function searchVehicles(): array
    {

        $quary = "SELECT * FROM `vehicle` INNER JOIN `model` ON `vehicle`.`model_model_id` = `model`.`model_id` INNER JOIN `company` ON `company`.`company_id` = `model`.`company_company_id` ; ";

        $resultSet = databaseConnection::executeQuery($quary);

        $results = [];

        while ($row = $resultSet->fetch_assoc()) {

            $results[] = $row;
        }

        return [
            'status' => 'success',
            'message' => 'Vehicles Loaded Successfully!',
            'data' => $results
        ];
    }

    public static function searchSpecificVehicles(int $vehi_id): array
    {

        $quary = "SELECT * FROM `vehicle` INNER JOIN `model` ON `vehicle`.`model_model_id` = `model`.`model_id` INNER JOIN `company` ON `company`.`company_id` = `model`.`company_company_id` WHERE `vehicle`.`vehi_id` = ? ; ";

        $resultSet = databaseConnection::executeQuery($quary, [$vehi_id], 'i');

        $results = [];

        while ($row = $resultSet->fetch_assoc()) {

            $results[] = $row;
        }

        return [
            'status' => 'success',
            'message' => 'Vehicles Loaded Successfully!',
            'data' => $results
        ];
    }


    public static function insertVehicle(int $model_model_id, string $vehi_model_nb, int $vehi_year, int $status_status_id, int $customer_cus_id, string $vehi_image1, string $vehi_desc, int $user_id): array
    {

        $query = "INSERT INTO `vehicle` (`model_model_id`,`vehi_plate_nb`,`vehi_year`,`status_status_id`,`customer_cus_id` , `vehi_image1` , `vehi_desc`) VALUES (?,?, ?,?,?,?,?)";
        $resultSet1 = databaseConnection::executeQuery($query, [$model_model_id, $vehi_model_nb, $vehi_year, $status_status_id, $customer_cus_id, $vehi_image1, $vehi_desc], 'isiiiss');

        Audit::insertAudit($user_id, "ADD", "Vehicle", $resultSet1['last_insert_id'], "NULL", "Model ID: {$model_model_id}, Vehicle Plate Number: {$vehi_model_nb}, Vehicle Year: {$vehi_year}, Status ID: {$status_status_id}, Customer ID: {$customer_cus_id}, Vehicle Image: {$vehi_image1}, Vehicle Description: {$vehi_desc}");

        return [
            'status' => 'success',
            'message' => 'Vehicle Added Successfully!'
        ];
    }

    public static function updateVehicle( int $model_model_id, string $vehi_model_nb, int $vehi_year, int $status_status_id, int $customer_cus_id, string $vehi_image1, string $vehi_desc, int $vehi_id, int $user_id ): array
    {

        $oldVehicleData = self::searchSpecificVehicles($vehi_id);
        $oldData = $oldVehicleData['data'][0] ?? null;

        if (!$oldData) {
            return [
                'status' => 'error',
                'message' => 'Vehicle not found!'
            ];
        }

        $oldValues = [
            'model_model_id' => $oldData['model_model_id'],
            'vehi_plate_nb' => $oldData['vehi_plate_nb'],
            'vehi_year' => $oldData['vehi_year'],
            'status_status_id' => $oldData['status_status_id'],
            'customer_cus_id' => $oldData['customer_cus_id'],
            'vehi_image1' => $oldData['vehi_image1'],
            'vehi_desc' => $oldData['vehi_desc']
        ];

        $newValues = [
            'model_model_id' => $model_model_id,
            'vehi_plate_nb' => $vehi_model_nb,
            'vehi_year' => $vehi_year,
            'status_status_id' => $status_status_id,
            'customer_cus_id' => $customer_cus_id,
            'vehi_image1' => $vehi_image1,
            'vehi_desc' => $vehi_desc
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
                'message' => 'No vehicle fields were changed.'
            ];
        }

        $query = "UPDATE `vehicle` SET `model_model_id` = ?, `vehi_plate_nb` = ?, `vehi_year` = ?, `status_status_id` = ?, `customer_cus_id` = ?, `vehi_image1` = ?, `vehi_desc` = ? WHERE `vehi_id` = ?";
        databaseConnection::executeQuery($query, [$model_model_id, $vehi_model_nb, $vehi_year, $status_status_id, $customer_cus_id, $vehi_image1, $vehi_desc, $vehi_id], 'isiiissi');

        $oldValueStr = json_encode($changedOld, JSON_UNESCAPED_UNICODE);
        $newValueStr = json_encode($changedNew, JSON_UNESCAPED_UNICODE);

        Audit::insertAudit($user_id, "UPDATE", "vehicle", $vehi_id, $oldValueStr, $newValueStr);

        return [
            'status' => 'success',
            'message' => 'Vehicle Updated Successfully!'
        ];
    }

    public static function deleteVehicle(int $vehi_id, int $user_id): array
    {

        $oldVehicleData = self::searchSpecificVehicles($vehi_id);
        $oldData = $oldVehicleData['data'][0] ?? null;

        if (!$oldData) {
            return [
                'status' => 'error',
                'message' => 'Vehicle not found!'
            ];
        }

        $oldValue = "Model ID: {$oldData['model_model_id']}, Plate: {$oldData['vehi_plate_nb']}, Year: {$oldData['vehi_year']}, Status ID: {$oldData['status_status_id']}, Customer ID: {$oldData['customer_cus_id']}, Image: {$oldData['vehi_image1']}, Description: {$oldData['vehi_desc']}";

        $query = "DELETE FROM `vehicle` WHERE `vehi_id` = ?;";
        // $query = "UPDATE `company` SET `status_status_id` = ? WHERE `company_id` = ?";
        databaseConnection::executeQuery($query, [$vehi_id], 'i');

        Audit::insertAudit( $user_id, "DELETE", "vehicle", $vehi_id, $oldValue, "NULL" );

        return [
            'status' => 'success',
            'message' => 'Vehicle Deleted Successfully!'
        ];
    }

    public static function vehicleExistsByDetails(string $vehi_model_nb): array
    {

        $query = "SELECT * FROM `vehicle` WHERE `vehi_plate_nb` = ? ; ";
        $resultSet = databaseConnection::executeQuery($query, [$vehi_model_nb], 's');


        if ($resultSet->num_rows > 0) {

            while ($row = $resultSet->fetch_assoc()) {

                if ($row['vehi_plate_nb'] === $vehi_model_nb) {
                    return [
                        'status' => 'error',
                        'message' => 'Vehicle Number already Used!'
                    ];
                }
            }
        }

        return [
            'status' => 'success',
            'message' => 'no dublicate found!'
        ];
    }

    public static function vehicleExistsByID(int $vehi_id): array
    {

        $query = "SELECT * FROM `vehicle` WHERE `vehi_id` = ? ; ";
        $resultSet = databaseConnection::executeQuery($query, [$vehi_id], 'i');

        if ($resultSet->num_rows > 0) {
            return [
                'status' => 'success',
                'message' => 'dublicate found!'
            ];
        }

        return [
            'status' => 'error',
            'message' => 'No Registered Vehicle found!'
        ];
    }
}
