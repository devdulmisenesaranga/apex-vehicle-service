<?php

// invoice with db section

namespace Models;

use Helpers\databaseConnection;
use Helpers\commonFunctions;
use Exception;

class Invoice
{
    
    public static function searchInvoices(): array
    {

        $query1 = "SELECT * FROM `invoice` INNER JOIN `vehicle` ON `invoice`.`vehicle_vehi_id` = `vehicle`.`vehi_id` INNER JOIN `customer` ON `customer`.`cus_id` = `vehicle`.`customer_cus_id` INNER JOIN `model` ON `model`.`model_id` = `vehicle`.`model_model_id` INNER JOIN `company` ON `company`.`company_id` = `model`.`company_company_id` INNER JOIN `payment_methods` ON `payment_methods`.`pm_id`=`invoice`.`payment_methods_pm_id` JOIN `employee` ON `employee`.`emp_id` = `invoice`.`employee_emp_id` INNER JOIN `status` ON `status`.`status_id` = `invoice`.`status_status_id` ORDER BY `invoice`.`inv_id` DESC; ";

        $resultSet1 = databaseConnection::executeQuery($query1);
        $invData = [];

        while ($row = $resultSet1->fetch_assoc()) {
            $invData[$row['inv_id']] = [
                'inv_id' => $row['inv_id'],
                'inv_number' => $row['inv_number'],
                'company_name' => $row['company_name'],
                'model_name' => $row['model_name'],
                'vehi_plate_nb' => $row['vehi_plate_nb'],
                'vehi_id' => $row['vehicle_vehi_id'],
                'cus_name' => $row['cus_name'],
                'cus_id' => $row['customer_cus_id'],
                'cus_mobile' => $row['cus_mobile'],
                'inv_to_be_paid' => $row['inv_to_be_paid'],
                'inv_total_paid' => $row['inv_total_paid'],
                'inv_date' => date("Y-m-d", strtotime($row['inv_date'])),
                'inv_date_auto' => date("Y-m-d", strtotime($row['inv_date_auto'])),
                'inv_desc' => $row['inv_desc'],
                'inv_serviced_km' => $row['inv_serviced_km'],
                'inv_serviced_next_km' => $row['inv_serviced_next_km'],
                'inv_serviced_next_date' => $row['inv_serviced_next_date'],
                'payment_methods_pm_id' => $row['payment_methods_pm_id'],
                'pm_id' => $row['pm_id'],
                'pm_type' => $row['pm_type'],
                'inv_service_discount' => $row['inv_service_discount'],
                'employee_emp_id' => $row['employee_emp_id'],
                'emp_id' => $row['emp_id'],
                'emp_name' => $row['emp_name'],
                'emp_nic' => $row['emp_nic'],
                'emp_mobile' => $row['emp_mobile'],
                'emp_address' => $row['emp_address'],
                'status_id' => $row['status_id'],
                'status_name' => $row['status_name'],
                'ser_type_names' => [],
                'invoiceItems' => []
            ];
        }

        $query2 = "SELECT * FROM `invoice_items` INNER JOIN `stock` ON `invoice_items`.`stock_stock_id` = `stock`.`stock_id` INNER JOIN `grn_items` ON `grn_items`.`stock_stock_id` = `stock`.`stock_id` INNER JOIN `model` ON `model`.`model_id` = `grn_items`.`model_model_id` INNER JOIN `company` ON `company`.`company_id` = `model`.`company_company_id` ";
        $resultSet2 = databaseConnection::executeQuery($query2);

        while ($row2 = $resultSet2->fetch_assoc()) {
            $invoice_id = $row2['invoice_inv_id'];
            if (isset($invData[$invoice_id])) {

                $invData[$invoice_id]['invoiceItems'][] = [
                    'model_name' => $row2['model_name'],
                    'company_name' => $row2['company_name'],
                    'stock_id' => $row2['stock_id'],
                    'grn_item_selling_price' => $row2['grn_item_selling_price'],
                    'inv_item_sold_price' => $row2['inv_item_sold_price'],
                    'inv_item_qty' => $row2['inv_item_qty'],
                    'inv_item_sold_discount' => $row2['inv_item_sold_discount'],
                ];
            }
        }

        $query3 = "SELECT st.ser_type_id, st.ser_type_name, st.ser_type_description, stp.ser_type_price_value, stp.ser_type_price_added_date , ihst.invoice_has_service_type_id , ihst.invoice_inv_id ,ihst.service_type_ser_type_id ,ihst.invoice_has_service_type_discount FROM invoice_has_service_type ihst JOIN service_type st ON ihst.service_type_ser_type_id = st.ser_type_id JOIN service_type_price stp ON st.ser_type_id = stp.service_type_ser_type_id WHERE stp.ser_type_price_added_date = ( SELECT MAX(stp2.ser_type_price_added_date) FROM service_type_price stp2 WHERE stp2.service_type_ser_type_id = st.ser_type_id ) ORDER BY st.ser_type_name ASC; ";
        $resultSet3 = databaseConnection::executeQuery($query3);

        while ($row3 = $resultSet3->fetch_assoc()) {
            $invoice_id = $row3['invoice_inv_id'];
            if (isset($invData[$invoice_id])) {

                $invData[$invoice_id]['ser_type_names'][] = $row3;
            }
        }

        $results = $invData;

        return [
            'status' => 'success',
            'message' => 'Invoices Loaded Successfully!',
            'data' => $results
        ];
    }

    public static function searchSpecificInvoice(int $inv_id): array
    {

        $query1 = "SELECT * FROM `invoice` INNER JOIN `vehicle` ON `invoice`.`vehicle_vehi_id` = `vehicle`.`vehi_id` INNER JOIN `customer` ON `customer`.`cus_id` = `vehicle`.`customer_cus_id` INNER JOIN `model` ON `model`.`model_id` = `vehicle`.`model_model_id` INNER JOIN `company` ON `company`.`company_id` = `model`.`company_company_id` INNER JOIN `payment_methods` ON `payment_methods`.`pm_id`=`invoice`.`payment_methods_pm_id` INNER JOIN `employee` ON `employee`.`emp_id` = `invoice`.`employee_emp_id` INNER JOIN `status` ON `status`.`status_id` = `invoice`.`status_status_id` WHERE `invoice`.`inv_id` = ? ORDER BY `invoice`.`inv_id` DESC; ";

        $resultSet1 = databaseConnection::executeQuery($query1, [$inv_id], 'i');
        $invData = [];

        while ($row = $resultSet1->fetch_assoc()) {
            $invData[$row['inv_id']] = [
                'inv_id' => $row['inv_id'],
                'inv_number' => $row['inv_number'],
                'company_name' => $row['company_name'],
                'model_name' => $row['model_name'],
                'vehi_plate_nb' => $row['vehi_plate_nb'],
                'vehi_id' => $row['vehicle_vehi_id'],
                'cus_name' => $row['cus_name'],
                'cus_id' => $row['customer_cus_id'],
                'cus_mobile' => $row['cus_mobile'],
                'inv_to_be_paid' => $row['inv_to_be_paid'],
                'inv_total_paid' => $row['inv_total_paid'],
                'inv_date' => date("Y-m-d", strtotime($row['inv_date'])),
                'inv_date_auto' => date("Y-m-d", strtotime($row['inv_date_auto'])),
                'inv_desc' => $row['inv_desc'],
                'inv_serviced_km' => $row['inv_serviced_km'],
                'inv_serviced_next_km' => $row['inv_serviced_next_km'],
                'inv_serviced_next_date' => $row['inv_serviced_next_date'],
                'payment_methods_pm_id' => $row['payment_methods_pm_id'],
                'pm_id' => $row['pm_id'],
                'pm_type' => $row['pm_type'],
                'inv_service_discount' => $row['inv_service_discount'],
                'employee_emp_id' => $row['employee_emp_id'],
                'emp_id' => $row['emp_id'],
                'emp_name' => $row['emp_name'],
                'emp_nic' => $row['emp_nic'],
                'emp_mobile' => $row['emp_mobile'],
                'emp_address' => $row['emp_address'],
                'status_id' => $row['status_id'],
                'status_name' => $row['status_name'],
                'ser_type_names' => [],
                'invoiceItems' => []
            ];
        }

        $query2 = "SELECT * FROM `invoice_items` INNER JOIN `stock` ON `invoice_items`.`stock_stock_id` = `stock`.`stock_id` INNER JOIN `grn_items` ON `grn_items`.`stock_stock_id` = `stock`.`stock_id` INNER JOIN `model` ON `model`.`model_id` = `grn_items`.`model_model_id` INNER JOIN `company` ON `company`.`company_id` = `model`.`company_company_id` ";
        $resultSet2 = databaseConnection::executeQuery($query2);

        while ($row2 = $resultSet2->fetch_assoc()) {
            $invoice_id = $row2['invoice_inv_id'];
            if (isset($invData[$invoice_id])) {

                $invData[$invoice_id]['invoiceItems'][] = [
                    'model_name' => $row2['model_name'],
                    'company_name' => $row2['company_name'],
                    'stock_id' => $row2['stock_id'],
                    'grn_item_selling_price' => $row2['grn_item_selling_price'],
                    'inv_item_sold_price' => $row2['inv_item_sold_price'],
                    'inv_item_qty' => $row2['inv_item_qty'],
                    'inv_item_sold_discount' => $row2['inv_item_sold_discount'],
                ];
            }
        }

        $query3 = "SELECT st.ser_type_id, st.ser_type_name, st.ser_type_description, stp.ser_type_price_value, stp.ser_type_price_added_date , ihst.invoice_has_service_type_id , ihst.invoice_inv_id ,ihst.service_type_ser_type_id ,ihst.invoice_has_service_type_discount FROM invoice_has_service_type ihst JOIN service_type st ON ihst.service_type_ser_type_id = st.ser_type_id JOIN service_type_price stp ON st.ser_type_id = stp.service_type_ser_type_id WHERE stp.ser_type_price_added_date = ( SELECT MAX(stp2.ser_type_price_added_date) FROM service_type_price stp2 WHERE stp2.service_type_ser_type_id = st.ser_type_id ) ORDER BY st.ser_type_name ASC; ";
        $resultSet3 = databaseConnection::executeQuery($query3);

        while ($row3 = $resultSet3->fetch_assoc()) {
            $invoice_id = $row3['invoice_inv_id'];
            if (isset($invData[$invoice_id])) {

                $invData[$invoice_id]['ser_type_names'][] = $row3;
            }
        }

        $results = $invData;

        return [
            'status' => 'success',
            'message' => 'Invoices Loaded Successfully!',
            'data' => $results
        ];
    }

    public static function insertInvoice(string $inv_number, int $customer_cus_id, int $vehicle_vehi_id, float $inv_to_be_paid, float $inv_total_paid, string $inv_date, string $inv_desc, float $inv_serviced_km, float $inv_serviced_next_km, string $inv_serviced_next_date, int $inv_service_discount, int $payment_methods_pm_id, int $employee_emp_id, array $inv_service_types, array $inv_items, int $user_id): array
    {

        try {

            databaseConnection::beginTransaction();

            $query1 = "INSERT INTO `invoice` (`inv_number`,`customer_cus_id`,`vehicle_vehi_id`,`inv_to_be_paid`, `inv_total_paid`, `inv_date_auto`,`inv_date`,`inv_desc`,`inv_serviced_km`, `inv_serviced_next_km`,`inv_serviced_next_date`,`inv_service_discount`, `payment_methods_pm_id`,`employee_emp_id`,`status_status_id`) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)";
            $resultSet1 = databaseConnection::executeQuery($query1, [$inv_number, $customer_cus_id, $vehicle_vehi_id, $inv_to_be_paid, $inv_total_paid, commonFunctions::getCurrentDateTime(), $inv_date, $inv_desc, $inv_serviced_km, $inv_serviced_next_km, $inv_serviced_next_date, $inv_service_discount, $payment_methods_pm_id, $employee_emp_id, 1], 'siiddsssddsdiii');

            if (!$resultSet1['success']) {
                throw new Exception('No Invoice rows Added!');
            }

            $invoice_id = $resultSet1['last_insert_id'];

            if ((!empty($inv_items) && is_array($inv_items)) || (!empty($inv_service_types) && is_array($inv_service_types))) {

                foreach ($inv_items as $inv_item) {

                    $query2 = "INSERT INTO `invoice_items` (`invoice_inv_id`,`stock_stock_id`,`inv_item_qty`, `inv_item_sold_price`,`inv_item_sold_discount`) VALUES (?,?,?,?,?)";
                    $resultSet2 = databaseConnection::executeQuery($query2, [$invoice_id, (int)$inv_item['stock_id'], (float)$inv_item['inv_item_qty'], (float)$inv_item['inv_item_sold_price'], (float)$inv_item['inv_item_sold_discount']], 'iiddd');

                    if (!$resultSet2['success']) {
                        throw new Exception('No Invoice Items rows Added!');
                    }

                    $query3 = "UPDATE `stock` SET `stock_qty` = `stock_qty` - ? WHERE `stock_id` = ?";
                    $resultSet3 = databaseConnection::executeQuery($query3, [(float)$inv_item['inv_item_qty'], (int)$inv_item['stock_id']], 'di');

                    if (!$resultSet3['success']) {
                        throw new Exception('No Stock rows Updated!');
                    }
                }

                foreach ($inv_service_types as $inv_service_type) {

                    $query4 = "INSERT INTO `invoice_has_service_type` (`invoice_inv_id`,`service_type_ser_type_id`,`invoice_has_service_type_discount`) VALUES (?,?,?)";
                    $resultSet4 = databaseConnection::executeQuery($query4, [$invoice_id, (int)$inv_service_type['service_type_ser_type_id'], (float)$inv_service_type['invoice_has_service_type_discount']], 'iid');

                    if (!$resultSet4['success']) {
                        throw new Exception('No invoice_has_service_type rows Added!');
                    }
                }
            }

            databaseConnection::commit();

            $newValues = [
                'inv_number' => $inv_number,
                'customer_cus_id' => $customer_cus_id,
                'vehicle_vehi_id' => $vehicle_vehi_id,
                'inv_to_be_paid' => $inv_to_be_paid,
                'inv_total_paid' => $inv_total_paid,
                'inv_date' => $inv_date,
                'inv_desc' => $inv_desc,
                'inv_serviced_km' => $inv_serviced_km,
                'inv_serviced_next_km' => $inv_serviced_next_km,
                'inv_serviced_next_date' => $inv_serviced_next_date,
                'inv_service_discount' => $inv_service_discount,
                'payment_methods_pm_id' => $payment_methods_pm_id,
                'employee_emp_id' => $employee_emp_id,
                'inv_service_types' => $inv_service_types,
                'inv_items' => $inv_items
            ];

            Audit::insertAudit($user_id, "ADD", "invoice", $invoice_id, "NULL", json_encode($newValues, JSON_UNESCAPED_UNICODE));

            return [
                'status' => 'success',
                'message' => 'Invoice Added Successfully!'
            ];
        } catch (Exception $e) {
            databaseConnection::rollback();
            return [
                'status' => 'error',
                'message' => $e->getMessage()
            ];
        }
    }

    public static function cancelInvoice(int $inv_id, int $user_id): array
    {
        try {
            databaseConnection::beginTransaction();

            $invoiceData = self::searchSpecificInvoice($inv_id);
            $invoice = $invoiceData['data'][$inv_id] ?? null;

            if (!$invoice) {
                return [
                    'status' => 'error',
                    'message' => 'Invoice not found!'
                ];
            }

            if (strtolower($invoice['status_name']) === 'Cancelled') {
                return [
                    'status' => 'error',
                    'message' => 'Invoice is already cancelled!'
                ];
            }

            $queryStatus = "SELECT * FROM `status` WHERE `status_name` = 'Cancelled' LIMIT 1";
            $resultStatus = databaseConnection::executeQuery($queryStatus);

            if ($resultStatus->num_rows === 0) {
                throw new Exception("Cancelled status not found in status table!");
            }

            $row = $resultStatus->fetch_assoc();
            $cancelStatusId = $row['status_id'];

            $queryUpdateInvoice = "UPDATE `invoice` SET `status_status_id` = ? WHERE `inv_id` = ?";
            $resultUpdateInvoice = databaseConnection::executeQuery($queryUpdateInvoice, [$cancelStatusId, $inv_id], 'ii');

            if (!$resultUpdateInvoice['success']) {
                throw new Exception("Failed to cancel invoice record!");
            }

            $queryItems = "SELECT `inv_item_qty`, `stock_stock_id` AS stock_id FROM `invoice_items` WHERE `invoice_inv_id` = ?";
            $resultItems = databaseConnection::executeQuery($queryItems, [$inv_id], 'i');

            if ($resultItems instanceof \mysqli_result && $resultItems->num_rows > 0) {
                while ($item = $resultItems->fetch_assoc()) {
                    $queryStock = "UPDATE `stock` SET `stock_qty` = `stock_qty` + ? WHERE `stock_id` = ?";
                    $resultStock = databaseConnection::executeQuery($queryStock, [$item['inv_item_qty'], $item['stock_id']], 'di');

                    if (!$resultStock['success']) {
                        throw new Exception("Failed to revert stock for item!");
                    }
                }
            }

            Audit::insertAudit($user_id, "CANCEL", "invoice", (string)$inv_id, json_encode(['inv_status' => $invoice['status_name']], JSON_UNESCAPED_UNICODE), json_encode(['inv_status' => 'Cancelled'], JSON_UNESCAPED_UNICODE));

            databaseConnection::commit();

            return [
                'status' => 'success',
                'message' => 'Invoice Cancelled successfully!'
            ];
        } catch (Exception $e) {
            databaseConnection::rollback();
            return [
                'status' => 'error',
                'message' => $e->getMessage()
            ];
        }
    }

    public static function InvoiceExistsByDetails(string $inv_number): array
    {

        $query = "SELECT * FROM `invoice` WHERE `inv_number` = ?; ";
        $resultSet = databaseConnection::executeQuery($query, [$inv_number], 's');


        if ($resultSet->num_rows > 0) {

            while ($row = $resultSet->fetch_assoc()) {

                if ($row['inv_number'] === $inv_number) {
                    return [
                        'status' => 'error',
                        'message' => 'Invoice Number is already Used!'
                    ];
                }
            }
        }

        return [
            'status' => 'success',
            'message' => 'no dublicate found!'
        ];
    }

    public static function InvoiceExistsByID(int $inv_id): array
    {

        $query = "SELECT * FROM `invoice` WHERE `inv_id` = ? ; ";
        $resultSet = databaseConnection::executeQuery($query, [$inv_id], 'i');

        if ($resultSet->num_rows > 0) {
            return [
                'status' => 'success',
                'message' => 'dublicate found!'
            ];
        }

        return [
            'status' => 'error',
            'message' => 'No Registered Invoice found!'
        ];
    }
}
