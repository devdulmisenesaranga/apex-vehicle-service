<?php

// GRN with db section

namespace Models;

use Helpers\databaseConnection;
use Helpers\commonFunctions;

class GRN
{

    public static function searchGRNs(): array
    {

        $query1 = "SELECT * FROM `grn` INNER JOIN `sales_reps` ON `grn`.`sales_reps_rep_id` = `sales_reps`.`rep_id` JOIN `company` ON `company`.`company_id` = `sales_reps`.`company_company_id` JOIN `payment_methods` ON `payment_methods`.`pm_id` = `grn`.`payment_methods_pm_id` ORDER BY `grn`.`grn_id` DESC; ";

        $resultSet1 = databaseConnection::executeQuery($query1);
        $grnData = [];

        while ($row = $resultSet1->fetch_assoc()) {
            $grnData[$row['grn_id']] = [
                'grn_id' => $row['grn_id'],
                'grn_nb' => $row['grn_nb'],
                'grn_date' => $row['grn_added_date_manual'],
                'grn_date_auto' => $row['grn_added_date_auto'],
                'grn_disc' => $row['grn_disc'],
                'payment_methods_pm_id' => $row['payment_methods_pm_id'],
                'pm_id' => $row['pm_id'],
                'pm_type' => $row['pm_type'],
                'rep_id' => $row['rep_id'],
                'rep_name' => $row['rep_name'],
                'company_name' => $row['company_name'],
                'grn_discount' => $row['grn_discount'],
                'products' => []
            ];
        }

        $query2 = "SELECT * FROM `grn_items` INNER JOIN `model` ON `model`.`model_id` = `grn_items`.`model_model_id` INNER JOIN `company` ON `company`.`company_id` = `model`.`company_company_id`";
        $resultSet2 = databaseConnection::executeQuery($query2);

        while ($row2 = $resultSet2->fetch_assoc()) {
            $grnId = $row2['grn_grn_id'];
            if (isset($grnData[$grnId])) {
                $grnData[$grnId]['products'][] = $row2;
            }
        }

        $results = $grnData;

        return [
            'status' => 'success',
            'message' => 'GRNs Loaded Successfully!',
            'data' => $results
        ];
    }

    public static function searchSpecificGRN(int $grn_id): array
    {

        $query1 = "SELECT * FROM `grn` INNER JOIN `sales_reps` ON `grn`.`sales_reps_rep_id` = `sales_reps`.`rep_id` JOIN `company` ON `company`.`company_id` = `sales_reps`.`company_company_id` JOIN `payment_methods` ON `payment_methods`.`pm_id` = `grn`.`payment_methods_pm_id` WHERE `grn`.`grn_id` = ? ORDER BY `grn`.`grn_id` DESC; ";

        $resultSet1 = databaseConnection::executeQuery($query1, [$grn_id], 'i');
        $grnData = [];

        while ($row = $resultSet1->fetch_assoc()) {
            $grnData[$row['grn_id']] = [
                'grn_id' => $row['grn_id'],
                'grn_nb' => $row['grn_nb'],
                'grn_date' => $row['grn_added_date_manual'],
                'grn_date_auto' => $row['grn_added_date_auto'],
                'grn_disc' => $row['grn_disc'],
                'payment_methods_pm_id' => $row['payment_methods_pm_id'],
                'pm_id' => $row['pm_id'],
                'pm_type' => $row['pm_type'],
                'rep_id' => $row['rep_id'],
                'rep_name' => $row['rep_name'],
                'company_name' => $row['company_name'],
                'grn_discount' => $row['grn_discount'],
                'products' => []
            ];
        }

        $query2 = "SELECT * FROM `grn_items` INNER JOIN `model` ON `model`.`model_id` = `grn_items`.`model_model_id` INNER JOIN `company` ON `company`.`company_id` = `model`.`company_company_id`";
        $resultSet2 = databaseConnection::executeQuery($query2);

        while ($row2 = $resultSet2->fetch_assoc()) {
            $grnId = $row2['grn_grn_id'];
            if (isset($grnData[$grnId])) {
                $grnData[$grnId]['products'][] = $row2;
            }
        }

        $results = $grnData;

        return [
            'status' => 'success',
            'message' => 'GRNs Loaded Successfully!',
            'data' => $results
        ];
    }

    public static function searchGRNItems(int $model_model_id, float $grn_item_buying_price, float $grn_item_selling_price, float $grn_item_discount): array
    {

        $quary = "SELECT * FROM `grn_items` WHERE `model_model_id` = ? AND `grn_item_buying_price` = ? AND `grn_item_selling_price` = ? AND `grn_item_discount` = ? ORDER BY `grn_item_id` DESC ; ";

        $resultSet = databaseConnection::executeQuery($quary, [$model_model_id, $grn_item_buying_price, $grn_item_selling_price, $grn_item_discount], 'iddd');

        $results = [];

        while ($row = $resultSet->fetch_assoc()) {

            $results[] = $row;
        }

        return [
            'status' => 'success',
            'message' => 'GRNItems Loaded Successfully!',
            'data' => $results
        ];
    }

    public static function insertGRN(string $grn_nb, string $grn_added_date_manual, float $grn_discount, int $sales_rep_id, int $payment_methods_pm_id, string $grn_disc, array $products, int $user_id): array
    {

        $query1 = "INSERT INTO `grn` (`grn_nb`, `grn_added_date_auto`, `grn_added_date_manual`, `grn_discount`, `sales_reps_rep_id`, `payment_methods_pm_id`, `grn_disc`) VALUES (?, ?, ?, ?, ?, ?, ?)";
        $resultSet1 = databaseConnection::executeQuery($query1, [$grn_nb, commonFunctions::getCurrentDateTime(), $grn_added_date_manual, $grn_discount, $sales_rep_id, $payment_methods_pm_id, $grn_disc], 'sssdiis');

        $grn_id = $resultSet1['last_insert_id'];
        $insertedItems = [];

        foreach ($products as $product) {

            $GRNItemData = self::searchGRNItems($product['id'], $product['buyingPrice'], $product['sellingPrice'], $product['productDiscount']);
            $GRNItems = $GRNItemData['data'][0] ?? null;

            $grn_item_id = null;

            if (empty($GRNItemData['data'])) {

                $query2 = "INSERT INTO `stock` (`stock_qty`) VALUES (?)";
                $resultSet2 =  databaseConnection::executeQuery($query2, [$product['quantity']], 'd');

                $stock_id = $resultSet2['last_insert_id'];

                $query3 = "INSERT INTO `grn_items` (`grn_grn_id`, `model_model_id`, `grn_item_qty`, `grn_item_des`, `grn_item_img`, `grn_item_buying_price`, `grn_item_selling_price`, `grn_item_discount`,`stock_stock_id`) VALUES (?, ?, ?,?, ?, ?, ?, ?, ?)";
                $resultSet3 = databaseConnection::executeQuery($query3, [$grn_id, $product['id'], $product['quantity'], $product['description'], $product['grn_item_img'], $product['buyingPrice'], $product['sellingPrice'], $product['productDiscount'], $stock_id], 'iidssdddi');

                $grn_item_id = $resultSet3['last_insert_id'];

            } else {

                $stock_id = $GRNItems['stock_stock_id'];

                $query4 = "INSERT INTO `grn_items` (`grn_grn_id`, `model_model_id`, `grn_item_qty`, `grn_item_des`, `grn_item_img`, `grn_item_buying_price`, `grn_item_selling_price`, `grn_item_discount`,`stock_stock_id`) VALUES (?, ?, ?, ?, ?, ?, ?, ?,?)";
                $resultSet4 = databaseConnection::executeQuery($query4, [$grn_id, $product['id'], $product['quantity'], $product['description'], $product['grn_item_img'], $product['buyingPrice'], $product['sellingPrice'], $product['productDiscount'], $stock_id], 'iidssdddi');

                $grn_item_id = $resultSet4['last_insert_id'];

                $query5 = "UPDATE `stock` SET `stock_qty` = `stock_qty` + ? WHERE `stock_id` = ? ";
                $resultSet5 = databaseConnection::executeQuery($query5, [$product['quantity'], $stock_id], 'di');

            }

            $insertedItems[] = [
                'grn_item_id' => $grn_item_id,
                'model_model_id' => $product['id'],
                'grn_item_qty' => $product['quantity'],
                'grn_item_des' => $product['description'],
                'grn_item_img' => $product['grn_item_img'],
                'grn_item_buying_price' => $product['buyingPrice'],
                'grn_item_selling_price' => $product['sellingPrice'],
                'grn_item_discount' => $product['productDiscount']
            ];
        }

        $auditData = ['grn_nb' => $grn_nb, 'grn_added_date_manual' => $grn_added_date_manual, 'grn_discount' => $grn_discount, 'sales_rep_id' => $sales_rep_id, 'payment_methods_pm_id' => $payment_methods_pm_id, 'grn_disc' => $grn_disc, 'items' => $insertedItems];

        Audit::insertAudit($user_id, "ADD", "grn", (string) $grn_id, "NULL", json_encode($auditData, JSON_UNESCAPED_UNICODE));

        return [
            'status' => 'success',
            'message' => 'GRN Added Successfully!'
        ];
    }

    public static function updateGRN(string $grn_added_date_manual, float $grn_discount, int $sales_rep_id, int $payment_methods_pm_id, string $grn_disc, array $products, int $grn_id, int $user_id): array
    {


        $oldGRNDataResponse = self::searchSpecificGRN($grn_id);
        $oldGRNData = $oldGRNDataResponse['data'][$grn_id] ?? null;

        if (!$oldGRNData) {
            return [
                'status' => 'error',
                'message' => 'GRN not found!'
            ];
        }

        $newGRNData = [
            'grn_added_date_manual' => $grn_added_date_manual,
            'grn_discount' => $grn_discount,
            'sales_reps_rep_id' => $sales_rep_id,
            'payment_methods_pm_id' => $payment_methods_pm_id,
            'grn_disc' => $grn_disc
        ];

        $oldGRNCompare = [
            'grn_added_date_manual' => $oldGRNData['grn_date'],
            'grn_discount' => $oldGRNData['grn_discount'],
            'sales_reps_rep_id' => $oldGRNData['rep_id'],
            'payment_methods_pm_id' => $oldGRNData['pm_id'],
            'grn_disc' => $oldGRNData['grn_disc']
        ];

        $changedOld = [];
        $changedNew = [];

        foreach ($newGRNData as $key => $newValue) {
            $oldValue = $oldGRNCompare[$key];
            if ($oldValue != $newValue) {
                $changedOld[$key] = $oldValue;
                $changedNew[$key] = $newValue;
            }
        }

        $query1 = "UPDATE `grn` SET `grn_added_date_manual` = ?, `grn_discount` = ?, `sales_reps_rep_id` = ?, `payment_methods_pm_id` = ?, `grn_disc` = ? WHERE `grn_id` = ?";
        databaseConnection::executeQuery($query1, [$grn_added_date_manual, $grn_discount, $sales_rep_id, $payment_methods_pm_id, $grn_disc, $grn_id], 'sdiisi');

        $changedProducts = [];
        foreach ($products as $product) {

            $oldProduct = null;
            foreach ($oldGRNData['products'] as $oldP) {
                if ($oldP['grn_item_id'] == $product['grn_item_id']) {
                    $oldProduct = $oldP;
                    break;
                }
            }

            if ($oldProduct) {

                $productChangesOld = [];
                $productChangesNew = [];
                foreach (['grn_item_qty', 'grn_item_des', 'grn_item_img', 'grn_item_buying_price', 'grn_item_selling_price', 'grn_item_discount'] as $field) {
                    if ($oldProduct[$field] != $product[$field]) {
                        $productChangesOld[$field] = $oldProduct[$field];
                        $productChangesNew[$field] = $product[$field];
                    }
                }

                if (!empty($productChangesOld)) {
                    $changedProducts[] = [
                        'grn_item_id' => $product['grn_item_id'],
                        'old' => $productChangesOld,
                        'new' => $productChangesNew
                    ];
                }
            }

            $query2 = "UPDATE `grn_items` SET `grn_item_qty` = ?, `grn_item_des` = ?, `grn_item_img` = ?, `grn_item_buying_price` = ?, `grn_item_selling_price` = ?, `grn_item_discount` = ?  WHERE `grn_item_id` = ?";
            databaseConnection::executeQuery($query2, [$product['grn_item_qty'], $product['grn_item_des'], $product['grn_item_img'], $product['grn_item_buying_price'], $product['grn_item_selling_price'], $product['grn_item_discount'], $product['grn_item_id']], 'dssdddi');

            if ($product['grn_item_qty'] != $oldProduct['grn_item_qty']) {

                $quantityDiff = abs($product['grn_item_qty'] - $oldProduct['grn_item_qty']);
                $operator = ($product['grn_item_qty'] > $oldProduct['grn_item_qty']) ? '+' : '-';

                $query3 = "UPDATE `stock` SET `stock_qty` = `stock_qty` {$operator} ? WHERE `stock_id` = ?";
                databaseConnection::executeQuery($query3, [$quantityDiff, $oldProduct['stock_stock_id']], 'di');
            }
        }

        if (!empty($changedOld) || !empty($changedProducts)) {
            $oldValueStr = json_encode(['grn' => $changedOld, 'products' => $changedProducts], JSON_UNESCAPED_UNICODE);
            $newValueStr = json_encode(['grn' => $changedNew, 'products' => $changedProducts], JSON_UNESCAPED_UNICODE);

            Audit::insertAudit($user_id, "UPDATE", "grn", $grn_id, $oldValueStr, $newValueStr);
        }

        return [
            'status' => 'success',
            'message' => 'GRN Updated & Audit Logged Successfully!'
        ];
        
    }

    public static function GRNExistsByDetails(string $grn_nb): array
    {

        $query = "SELECT * FROM `grn` WHERE `grn_nb` = ?; ";
        $resultSet = databaseConnection::executeQuery($query, [$grn_nb], 's');


        if ($resultSet->num_rows > 0) {

            while ($row = $resultSet->fetch_assoc()) {

                if ($row['grn_nb'] === $grn_nb) {
                    return [
                        'status' => 'error',
                        'message' => 'GRN Number is already Used!'
                    ];
                }
            }
        }

        return [
            'status' => 'success',
            'message' => 'no dublicate found!'
        ];
    }

    public static function GRNExistsByID(int $grn_id): array
    {

        $query = "SELECT * FROM `grn` WHERE `grn_nb` = ? ; ";
        $resultSet = databaseConnection::executeQuery($query, [$grn_id], 'i');

        if ($resultSet->num_rows > 0) {
            return [
                'status' => 'success',
                'message' => 'dublicate found!'
            ];
        }

        return [
            'status' => 'error',
            'message' => 'No Registered GRN found!'
        ];
    }
}
