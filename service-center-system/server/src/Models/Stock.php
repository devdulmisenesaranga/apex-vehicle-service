<?php

// stock with db section

namespace Models;

use Helpers\databaseConnection;

class Stock 
{
    public static function searchStocks(): array
    {

        $quary = "SELECT * FROM `stock` INNER JOIN `grn_items` ON `grn_items`.`stock_stock_id` = `stock`.`stock_id` INNER JOIN `model` ON `model`.`model_id` = `grn_items`.`model_model_id` INNER JOIN `company` ON `company`.`company_id` = `model`.`company_company_id` INNER JOIN `company_type` ON `company`.`company_type_company_type_id` = `company_type`.`company_type_id` WHERE `company_type_id` = ? ; ";

        $resultSet = databaseConnection::executeQuery($quary , [1] , 'i');

        $results = [];

        while ($row = $resultSet->fetch_assoc()) {

            $results[] = [
                'stock_id' => $row['stock_id'],
                'model_name' => $row['model_name'],
                'company_name' => $row['company_name'],
                'company_type_name' => $row['company_type_name'],
                'stock_qty' => $row['stock_qty'],
                'grn_item_selling_price' => $row['grn_item_selling_price'],
                'grn_item_discount' => $row['grn_item_discount'],
            ];
        }

        return [
            'status' => 'success',
            'message' => 'Stocks Loaded Successfully!',
            'data' => $results
        ];
    }

    public static function searchStocksforLowStock(): array
    {

        $quary = "SELECT * FROM `stock` INNER JOIN `grn_items` ON `grn_items`.`stock_stock_id` = `stock`.`stock_id` INNER JOIN `model` ON `model`.`model_id` = `grn_items`.`model_model_id` INNER JOIN `company` ON `company`.`company_id` = `model`.`company_company_id` INNER JOIN `company_type` ON `company`.`company_type_company_type_id` = `company_type`.`company_type_id` WHERE `company_type_id` = ? AND `stock_qty` < ?; ";

        $resultSet = databaseConnection::executeQuery($quary , [1 , 11] , 'ii');

        $results = [];

        while ($row = $resultSet->fetch_assoc()) {

            $results[] = [
                'stock_id' => $row['stock_id'],
                'model_name' => $row['model_name'],
                'company_name' => $row['company_name'],
                'company_type_name' => $row['company_type_name'],
                'stock_qty' => $row['stock_qty'],
                'grn_item_selling_price' => $row['grn_item_selling_price'],
                'grn_item_discount' => $row['grn_item_discount'],
            ];
        }

        return [
            'status' => 'success',
            'message' => 'Stocks for Low Stock Loaded Successfully!',
            'data' => $results
        ];
    }

}

?>
