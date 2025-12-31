<?php

// models with db section

namespace Models;

use Helpers\databaseConnection;
use Helpers\commonFunctions;

class Model
{
    public static function searchModels(): array
    {

        $quary = "SELECT * FROM `model` INNER JOIN `company` ON `model`.`company_company_id` = `company`.`company_id` ; ";

        $resultSet = databaseConnection::executeQuery($quary);

        $results = [];

        while ($row = $resultSet->fetch_assoc()) {

            $results[] = $row;
        }

        return [
            'status' => 'success',
            'message' => 'Models Loaded Successfully!',
            'data' => $results
        ];
    }

    public static function searchSpecificModels(int $model_id): array
    {

        $quary = "SELECT * FROM `model` INNER JOIN `company` ON `model`.`company_company_id` = `company`.`company_id` WHERE `model`.`model_id` = ? ; ";

        $resultSet = databaseConnection::executeQuery($quary, [$model_id], 'i');

        $results = [];

        while ($row = $resultSet->fetch_assoc()) {

            $results[] = $row;
        }

        return [
            'status' => 'success',
            'message' => 'Models Loaded Successfully!',
            'data' => $results
        ];
    }

    public static function searchModelswithStock(): array
    {

        $quary1 = "SELECT * FROM `model` INNER JOIN `company` ON `model`.`company_company_id` = `company`.`company_id` INNER JOIN `company_type` ON `company`.`company_type_company_type_id` = `company_type`.`company_type_id` WHERE `company_type_id` = ?  ; ";

        $resultSet1 = databaseConnection::executeQuery($quary1, [1], 'i');

        $modelData = [];

        while ($row1 = $resultSet1->fetch_assoc()) {

            $modelData[$row1['model_id']] = [
                'model_id' => $row1['model_id'],
                'model_nb' => $row1['model_nb'],
                'model_name' => $row1['model_name'],
                'company_name' => $row1['company_name'],
                'model_desc' => $row1['model_desc'],
                'stocks' => []
            ];
        }

        $quary2 = "SELECT * FROM `stock` INNER JOIN `grn_items` ON `grn_items`.`stock_stock_id` = `stock`.`stock_id`; ";

        $resultSet2 = databaseConnection::executeQuery($quary2);

        while ($row2 = $resultSet2->fetch_assoc()) {
            $model_id = $row2['model_model_id'];
            if (isset($modelData[$model_id])) {

                $modelData[$model_id]['stocks'][] = [
                    'stockId' => $row2['stock_id'],
                    'stkBuyPrice' => $row2['grn_item_buying_price'],
                    'stkSellPrice' => $row2['grn_item_selling_price'],
                    'stkQuantity' => $row2['stock_qty'],
                    'stkDiscount' => $row2['grn_item_discount'],
                    'stkDescription' => $row2['grn_item_des'],
                ];
            }
        }

        $results = $modelData;

        return [
            'status' => 'success',
            'message' => 'Models Loaded Successfully!',
            'data' => $results
        ];
    }


    public static function searchModelsforVehicles(): array
    {

        $quary1 = "SELECT * FROM `model` INNER JOIN `company` ON `model`.`company_company_id` = `company`.`company_id` INNER JOIN `company_type` ON `company`.`company_type_company_type_id` = `company_type`.`company_type_id` WHERE `company_type_id` = ?  ; ";

        $resultSet1 = databaseConnection::executeQuery($quary1, [2], 'i');

        $results = [];

        while ($row = $resultSet1->fetch_assoc()) {

            $results[] = $row;
        }

        return [
            'status' => 'success',
            'message' => 'Models Loaded Successfully!',
            'data' => $results
        ];
    }

    public static function searchModelsforVehiclesbyID(int $company_id): array
    {

        $quary1 = "SELECT * FROM `model` INNER JOIN `company` ON `model`.`company_company_id` = `company`.`company_id` INNER JOIN `company_type` ON `company`.`company_type_company_type_id` = `company_type`.`company_type_id` WHERE `company_type_id` = ? AND `company_id` = ?  ; ";

        $resultSet1 = databaseConnection::executeQuery($quary1, [2, $company_id], 'ii');

        $results = [];

        while ($row = $resultSet1->fetch_assoc()) {

            $results[] = $row;
        }

        return [
            'status' => 'success',
            'message' => 'Models Loaded Successfully!',
            'data' => $results
        ];
    }



    public static function insertModel(string $model_name, int $company_company_id, string $model_nb, string $model_img, string $model_desc, int $user_id): array
    {

        $query = "INSERT INTO `model` (`model_name`,`company_company_id`,`model_nb`,`model_img`,`model_desc`) VALUES (?, ?,?,?,?)";
        $resultSet1 = databaseConnection::executeQuery($query, [$model_name, $company_company_id, $model_nb, $model_img, $model_desc], 'sisss');

        Audit::insertAudit($user_id, "ADD", "Model", $resultSet1['last_insert_id'], "NULL", "Model Name: {$model_name}, Company ID: {$company_company_id}, Model Number: {$model_nb}, Model Image: {$model_img}, Model Description: {$model_desc}");

        return [
            'status' => 'success',
            'message' => 'Model Added Successfully!'
        ];
    }

    public static function updateModel(string $model_name, int $company_company_id, string $model_img, string $model_desc, int $model_id, string $model_nb, int $user_id): array
    {

        $oldModelData = self::searchSpecificModels($model_id);
        $oldData = $oldModelData['data'][0] ?? null;

        if (!$oldData) {
            return [
                'status' => 'error',
                'message' => 'Model not found!'
            ];
        }

        $oldValues = [
            'model_name' => $oldData['model_name'],
            'company_company_id' => $oldData['company_company_id'],
            'model_img' => $oldData['model_img'],
            'model_nb' => $oldData['model_nb'],
            'model_desc' => $oldData['model_desc']
        ];

        $newValues = [
            'model_name' => $model_name,
            'company_company_id' => $company_company_id,
            'model_img' => $model_img,
            'model_nb' => $model_nb,
            'model_desc' => $model_desc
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

        $query = "UPDATE `model` SET `model_name` = ?, `company_company_id` = ?, `model_img` = ?, `model_nb` = ?, `model_desc` = ? WHERE `model_id` = ?";
        databaseConnection::executeQuery($query, [$model_name, $company_company_id, $model_img, $model_nb, $model_desc, $model_id], 'sisssi');

        $oldValueStr = json_encode($changedOld, JSON_UNESCAPED_UNICODE);
        $newValueStr = json_encode($changedNew, JSON_UNESCAPED_UNICODE);

        Audit::insertAudit($user_id, "UPDATE", "model", $model_id, $oldValueStr, $newValueStr);

        return [
            'status' => 'success',
            'message' => 'Model Updated Successfully!'
        ];
    }

    public static function deleteModel(int $model_id, int $user_id): array
    {

        $oldDataResult = self::searchSpecificModels($model_id);
        $oldData = $oldDataResult['data'][0] ?? null;

        if (!$oldData) {
            return [
                'status' => 'error',
                'message' => 'Model not found!'
            ];
        }

        $oldValue = "Model Name: {$oldData['model_name']}, Company ID: {$oldData['company_company_id']}, Model Number: {$oldData['model_nb']}, Model Image: {$oldData['model_img']}, Model Description: {$oldData['model_desc']}";

        $query = "DELETE FROM `model` WHERE `model_id` = ?;";
        // $query = "UPDATE `model` SET `status_status_id` = ? WHERE `model` = ?";
        databaseConnection::executeQuery($query, [$model_id], 'i');

        Audit::insertAudit($user_id, "DELETE", "model", $model_id, $oldValue, "NULL");

        return [
            'status' => 'success',
            'message' => 'Model Status Change Successfully!'
        ];
    }

    public static function modelExistsByDetails(string $model_name): array
    {

        $query = "SELECT * FROM `model` WHERE `model_name` = ? ; ";
        $resultSet = databaseConnection::executeQuery($query, [$model_name], 's');


        if ($resultSet->num_rows > 0) {

            while ($row = $resultSet->fetch_assoc()) {

                if ($row['model_name'] === $model_name) {
                    return [
                        'status' => 'error',
                        'message' => 'Your Model Name is already Used!'
                    ];
                }
            }
        }

        return [
            'status' => 'success',
            'message' => 'no dublicate found!'
        ];
    }

    public static function modelExistsByID(int $model_id): array
    {

        $query = "SELECT * FROM `model` WHERE `model_id` = ? ; ";
        $resultSet = databaseConnection::executeQuery($query, [$model_id], 'i');

        if ($resultSet->num_rows > 0) {
            return [
                'status' => 'success',
                'message' => 'dublicate found!'
            ];
        }

        return [
            'status' => 'error',
            'message' => 'No Registered Model found!'
        ];
    }
}
