<?php

// customer with db section

namespace Models;

use Helpers\databaseConnection;
use Helpers\commonFunctions;

class Customer
{

    public static function searchCustomerswithVehicles(): array
    {

        $quary1 = "SELECT * FROM `customer` ; ";

        $resultSet1 = databaseConnection::executeQuery($quary1);

        $customerData = [];

        $customerID = '';
        $vehicleID = '';

        while ($row1 = $resultSet1->fetch_assoc()) {

            $customerData[$row1['cus_id']] = [
                'cus_id' => $row1['cus_id'],
                'cus_name' => $row1['cus_name'],
                'cus_mobile' => $row1['cus_mobile'],
                'cus_email' => $row1['cus_email'],
                'cus_reg_date' => $row1['cus_reg_date'],
                'balance' => '0',
                'cus_desc' => $row1['cus_desc'],
                'status' => 'Active',
                'vehicles' => []
            ];
        }




        $quary2 = "SELECT * FROM `vehicle` INNER JOIN `model` ON `model`.`model_id` = `vehicle`.`model_model_id` INNER JOIN `company` ON `model`.`company_company_id` = `company`.`company_id` INNER JOIN `status` ON `status`.`status_id` = `vehicle`.`status_status_id` WHERE `status_id` = ? ; ";
        $resultSet2 = databaseConnection::executeQuery($quary2, [1], 'i');

        while ($row2 = $resultSet2->fetch_assoc()) {

            $customerID = $row2['customer_cus_id'];
            $vehicleID = $row2['vehi_id'];

            if (isset($customerData[$customerID])) {
                $customerData[$customerID]['vehicles'][$vehicleID] = [
                    'vehi_id' => $row2['vehi_id'],
                    'brand' => $row2['company_name'],
                    'model' => $row2['model_name'],
                    'year' => $row2['vehi_year'],
                    'plate' => $row2['vehi_plate_nb'],
                    'description' => $row2['vehi_desc'],
                    'invoice' => []
                ];
            }
        }

        $quary3 = "SELECT i.customer_cus_id , i.vehicle_vehi_id ,i.inv_id, i.inv_number,i.inv_to_be_paid, i.inv_date,i.inv_serviced_km,i.inv_serviced_next_km,i.inv_serviced_next_date, it.items_total, stt.services_total, (it.items_total + stt.services_total) AS invoice_total FROM invoice i LEFT JOIN ( SELECT ii.invoice_inv_id, SUM(ii.inv_item_qty * ii.inv_item_sold_price) AS items_total FROM invoice_items ii GROUP BY ii.invoice_inv_id ) it ON it.invoice_inv_id = i.inv_id LEFT JOIN ( SELECT ihst.invoice_inv_id, SUM( stp.ser_type_price_value * (1 - IFNULL(ihst.invoice_has_service_type_discount, 0) / 100) ) AS services_total FROM invoice_has_service_type ihst JOIN service_type st ON st.ser_type_id = ihst.service_type_ser_type_id JOIN service_type_price stp ON stp.ser_type_price_id = ( SELECT stp2.ser_type_price_id FROM service_type_price stp2 WHERE stp2.service_type_ser_type_id = st.ser_type_id ORDER BY stp2.ser_type_price_added_date DESC LIMIT 1 ) GROUP BY ihst.invoice_inv_id) stt ON stt.invoice_inv_id = i.inv_id;";

        $resultSet3 = databaseConnection::executeQuery($quary3);

        while ($row3 = $resultSet3->fetch_assoc()) {

            $vehicleID = $row3['vehicle_vehi_id'];
            $customerID = $row3['customer_cus_id'];
            $invoiceID = $row3['inv_id'];

            if (isset($customerData[$customerID]['vehicles'][$vehicleID]['invoice'])) {
                $customerData[$customerID]['vehicles'][$vehicleID]['invoice'][$invoiceID] = [
                    'inv_id' => $row3['inv_id'],
                    'inv_number' => $row3['inv_number'],
                    'inv_to_be_paid' => $row3['inv_to_be_paid'],
                    'inv_date' => $row3['inv_date'],
                    'inv_serviced_km' => $row3['inv_serviced_km'],
                    'inv_serviced_next_km' => $row3['inv_serviced_next_km'],
                    'inv_serviced_next_date' => $row3['inv_serviced_next_date'],
                    'inv_total' => $row3['invoice_total'],
                    'invoiceDetails' => []
                ];
            }

            $customerData[$customerID]['balance'] = $row3['inv_to_be_paid'];
        }

        $quary4 = "SELECT * FROM `invoice_items` INNER JOIN `stock` ON `stock`.`stock_id` = `invoice_items`.`stock_stock_id` INNER JOIN `grn_items` ON `grn_items`.`stock_stock_id` = `stock`.`stock_id` INNER JOIN `model` ON `model`.`model_id` = `grn_items`.`model_model_id` INNER JOIN `company` ON `company`.`company_id` = `model`.`company_company_id` INNER JOIN `invoice` ON `invoice`.`inv_id` = `invoice_items`.`invoice_inv_id` ;";

        $resultSet4 = databaseConnection::executeQuery($quary4);

        while ($row4 = $resultSet4->fetch_assoc()) {

            $vehicleID = $row4['vehicle_vehi_id'];
            $customerID = $row4['customer_cus_id'];
            $invoiceID = $row4['invoice_inv_id'];
            $invoiceItemID = $row4['inv_item_id'];

            if (isset($customerData[$customerID]['vehicles'][$vehicleID]['invoice'][$invoiceID]['invoiceDetails'])) {
                $customerData[$customerID]['vehicles'][$vehicleID]['invoice'][$invoiceID]['invoiceDetails'][$invoiceItemID] = [
                    'inv_item_id' => $row4['inv_item_id'],
                    'company_id' => $row4['company_id'],
                    'company_name' => $row4['company_name'],
                    'model_id' => $row4['model_id'],
                    'model_name' => $row4['model_name'],
                    'inv_item_qty' => $row4['inv_item_qty'],
                    'inv_item_sold_price' => $row4['inv_item_sold_price'],
                    'inv_item_sold_discount' => $row4['inv_item_sold_discount'],
                ];
            }
        }

        $results = $customerData;

        return [
            'status' => 'success',
            'message' => 'Customers with Vehicle and Invoice Loaded Successfully!',
            'data' => $results
        ];
    }


    public static function searchCustomers(): array
    {

        $quary = "SELECT * FROM `customer` ; ";

        $resultSet = databaseConnection::executeQuery($quary);

        $results = [];

        while ($row = $resultSet->fetch_assoc()) {

            $results[] = $row;
        }

        return [
            'status' => 'success',
            'message' => 'Customers Loaded Successfully!',
            'data' => $results
        ];
    }

    public static function searchSpecificCustomers(int $customer_id): array
    {

        $quary = "SELECT * FROM `customer` WHERE `cus_id` = ? ; ";

        $resultSet = databaseConnection::executeQuery($quary, [$customer_id], 'i');

        $results = [];

        while ($row = $resultSet->fetch_assoc()) {

            $results[] = $row;
        }

        return [
            'status' => 'success',
            'message' => 'Customers Loaded Successfully!',
            'data' => $results
        ];
    }


    public static function insertCustomer(string $cus_name, string $cus_email, string $cus_mobile, string $cus_note, int $user_id): array
    {

        $query = "INSERT INTO `customer` (`cus_name`,`cus_email`,`cus_mobile`,`cus_reg_date`,`cus_desc`) VALUES (?,?,?,?,?)";
        $resultSet = databaseConnection::executeQuery($query, [$cus_name, $cus_email, $cus_mobile, commonFunctions::getCurrentDateTime(), $cus_note], 'sssss');

        Audit::insertAudit($user_id, "ADD", "Customer", $resultSet['last_insert_id'], "NULL", "Customer Name: {$cus_name}, Customer Email: {$cus_email}, Customer Mobile: {$cus_mobile}, Customer Description: {$cus_note}");

        return [
            'status' => 'success',
            'message' => 'Customer Added Successfully!'
        ];
    }

    public static function updateCustomer(int $cus_id, string $cus_name, string $cus_email, string $cus_mobile, string $cus_note, int $user_id ): array
    {

        $oldCustomerData = self::searchSpecificCustomers($cus_id);
        $oldData = $oldCustomerData['data'][0] ?? null;

        if (!$oldData) {
            return [
                'status' => 'error',
                'message' => 'Customer not found!'
            ];
        }

        $oldValues = [
            'cus_name'   => $oldData['cus_name'],
            'cus_email'  => $oldData['cus_email'],
            'cus_mobile' => $oldData['cus_mobile'],
            'cus_desc'   => $oldData['cus_desc']
        ];

        $newValues = [
            'cus_name'   => $cus_name,
            'cus_email'  => $cus_email,
            'cus_mobile' => $cus_mobile,
            'cus_desc'   => $cus_note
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

        $query = "UPDATE `customer` SET `cus_name` = ?, `cus_email` = ?, `cus_mobile` = ?, `cus_desc` = ? WHERE `cus_id` = ?";
        databaseConnection::executeQuery($query, [$cus_name, $cus_email, $cus_mobile, $cus_note, $cus_id], 'ssssi');

        $oldValueStr = json_encode($changedOld, JSON_UNESCAPED_UNICODE);
        $newValueStr = json_encode($changedNew, JSON_UNESCAPED_UNICODE);

        Audit::insertAudit($user_id, "UPDATE", "customer", $cus_id, $oldValueStr, $newValueStr);

        return [
            'status' => 'success',
            'message' => 'Customer Updated Successfully!'
        ];
    }


    public static function deleteCustomer(int $cus_id): array
    // public static function deleteCustomer(int $cus_id, int $cus_status_id): array
    {
        $query = "DELETE FROM `customer` WHERE `cus_id` = ?;";
        // $query = "UPDATE `customer` SET `status_status_id` = ? WHERE `cus_id` = ?";
        databaseConnection::executeQuery($query, [$cus_id], 'i');
        // Database::executeQuery($query, [$cus_status_id , $cus_id], 'ii');

        return [
            'status' => 'success',
            'message' => 'Customer Deleted Successfully!'
        ];
    }

    public static function customerExistsByDetails(string $cus_name, string $cus_mobile, string $cus_email, int $cus_id): array
    {
        if ($cus_id == 0) {
            $query = "SELECT * FROM `customer` WHERE `cus_name` = ? OR `cus_mobile` = ? OR `cus_email` = ? ; ";
            $resultSet = databaseConnection::executeQuery($query, [$cus_name, $cus_mobile, $cus_email], 'sss');
        } else {
            $query = "SELECT * FROM `customer` WHERE (`cus_name` = ? OR `cus_mobile` = ? OR `cus_email` = ?) AND `cus_id`!=? ; ";
            $resultSet = databaseConnection::executeQuery($query, [$cus_name, $cus_mobile, $cus_email, $cus_id], 'sssi');
        }

        if ($resultSet->num_rows > 0) {

            while ($row = $resultSet->fetch_assoc()) {

                if ($row['cus_name'] === $cus_name) {
                    return [
                        'status' => 'error',
                        'message' => 'Your Name is already Used!'
                    ];
                }

                if ($row['cus_mobile'] === $cus_mobile) {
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

    public static function customerExistsByID(int $cus_id): array
    {

        $query = "SELECT * FROM `customer` WHERE `cus_id` = ? ; ";
        $resultSet = databaseConnection::executeQuery($query, [$cus_id], 'i');

        if ($resultSet->num_rows > 0) {
            return [
                'status' => 'success',
                'message' => 'dublicate found!'
            ];
        }

        return [
            'status' => 'error',
            'message' => 'No Registered Customer found!'
        ];
    }
}
