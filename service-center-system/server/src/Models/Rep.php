<?php

// rep with db section

namespace Models;

use Helpers\databaseConnection;
use Helpers\commonFunctions;

class Rep
{
    public static function searchReps(): array
    {

        $quary = "SELECT * FROM `sales_reps` INNER JOIN `company` ON `company`.`company_id` = `sales_reps`.`company_company_id`; ";

        $resultSet = databaseConnection::executeQuery($quary);

        $results = [];

        while ($row = $resultSet->fetch_assoc()) {

            $results[] = $row;
        }

        return [
            'status' => 'success',
            'message' => 'Reps Loaded Successfully!',
            'data' => $results
        ];
    }

    public static function searchSpecificReps(int $rep_id): array
    {

        $quary = "SELECT * FROM `sales_reps` INNER JOIN `company` ON `company`.`company_id` = `sales_reps`.`company_company_id` WHERE `sales_reps`.`rep_id` = ?; ";

        $resultSet = databaseConnection::executeQuery($quary, [$rep_id], 'i');

        $results = [];

        while ($row = $resultSet->fetch_assoc()) {

            $results[] = $row;
        }

        return [
            'status' => 'success',
            'message' => 'Reps Loaded Successfully!',
            'data' => $results
        ];
    }

    public static function insertRep(string $rep_index, string $rep_name, string $rep_email, string $rep_mobile, int $rep_company_id, int $rep_status_id, string $rep_desc, int $user_id): array
    {

        $query = "INSERT INTO `sales_reps` (`rep_index`,`rep_name`,`rep_email`,`rep_mobile`,`company_company_id`,`rep_reg_date`,`status_status_id`,`rep_desc`) VALUES (?, ?,?,?,?,?,?,?)";
        $resultSet1 = databaseConnection::executeQuery($query, [$rep_index, $rep_name, $rep_email, $rep_mobile, $rep_company_id, commonFunctions::getCurrentDateTime(), $rep_status_id, $rep_desc], 'ssssisis');

        Audit::insertAudit($user_id, "ADD", "Sales Reps", $resultSet1['last_insert_id'], "NULL", "Rep Index: {$rep_index}, Rep Name: {$rep_name}, Rep Email: {$rep_email}, Rep Mobile: {$rep_mobile}, Company ID: {$rep_company_id}, Status ID: {$rep_status_id}, Rep Description: {$rep_desc}");

        return [
            'status' => 'success',
            'message' => 'Rep Added Successfully!'
        ];
    }

    public static function updateRep(int $rep_id, string $rep_index, string $rep_name, string $rep_email, string $rep_mobile, int $rep_company_id, int $rep_status_id, string $rep_desc, int $user_id): array
    {

        $oldRepData = self::searchSpecificReps($rep_id);
        $oldData = $oldRepData['data'][0] ?? null;

        if (!$oldData) {
            return [
                'status' => 'error',
                'message' => 'Sales representative not found!'
            ];
        }

        $oldValues = [
            'rep_index' => $oldData['rep_index'],
            'rep_name' => $oldData['rep_name'],
            'rep_email' => $oldData['rep_email'],
            'rep_mobile' => $oldData['rep_mobile'],
            'company_company_id' => $oldData['company_company_id'],
            'status_status_id' => $oldData['status_status_id'],
            'rep_desc' => $oldData['rep_desc']
        ];

        $newValues = [
            'rep_index' => $rep_index,
            'rep_name' => $rep_name,
            'rep_email' => $rep_email,
            'rep_mobile' => $rep_mobile,
            'company_company_id' => $rep_company_id,
            'status_status_id' => $rep_status_id,
            'rep_desc' => $rep_desc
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
                'message' => 'No changes detected.'
            ];
        }

        $query = "UPDATE `sales_reps` SET `rep_index` = ?, `rep_name` = ?, `rep_email` = ?, `rep_mobile` = ?, `company_company_id` = ?, `status_status_id` = ?, `rep_desc` = ? WHERE `rep_id` = ?";

        databaseConnection::executeQuery($query, [$rep_index, $rep_name, $rep_email, $rep_mobile, $rep_company_id, $rep_status_id, $rep_desc, $rep_id], 'ssssiisi');

        $oldValueStr = json_encode($changedOld, JSON_UNESCAPED_UNICODE);
        $newValueStr = json_encode($changedNew, JSON_UNESCAPED_UNICODE);

        Audit::insertAudit($user_id, "UPDATE", "sales_reps", $rep_id, $oldValueStr, $newValueStr);

        return [
            'status' => 'success',
            'message' => 'Rep Updated Successfully!'
        ];
    }

    public static function deOrActiveRep(int $rep_id, string $rep_index, int $rep_status_id, int $user_id): array
    {

        $oldRepData = self::searchSpecificReps($rep_id);
        $oldData = $oldRepData['data'][0] ?? null;

        if (!$oldData) {
            return [
                'status' => 'error',
                'message' => 'Rep Details not found!'
            ];
        }

        $oldStatusId = $oldData['status_status_id'];
        if ($oldStatusId == $rep_status_id) {
            return [
                'status' => 'no-change',
                'message' => 'Rep status is already the same.'
            ];
        }

        // $query = "DELETE FROM `sales_reps` WHERE `rep_id` = ? OR `rep_index` = ?";
        $query = "UPDATE `sales_reps` SET `status_status_id` = ? WHERE `rep_id` = ? OR `rep_index` = ?";
        databaseConnection::executeQuery($query, [$rep_status_id, $rep_id, $rep_index], 'iis');

        $oldValue = "Status ID: {$oldStatusId}";
        $newValue = "Status ID: {$rep_status_id}";

        Audit::insertAudit($user_id, "UPDATE", "Rep", $rep_id, $oldValue, $newValue);

        return [
            'status' => 'success',
            'message' => 'Rep Status Change Successfully!'
        ];
    }

    public static function repExistsByDetails(string $rep_index, string $rep_mobile): array
    {

        $query = "SELECT * FROM `sales_reps` WHERE `rep_index` = ? OR `rep_mobile` = ? ";
        $resultSet = databaseConnection::executeQuery($query, [$rep_index, $rep_mobile], 'ss');


        if ($resultSet->num_rows > 0) {

            while ($row = $resultSet->fetch_assoc()) {

                if ($row['rep_index'] === $rep_index) {
                    return [
                        'status' => 'error',
                        'message' => 'Your Index is already Used!'
                    ];
                }

                if ($row['rep_mobile'] === $rep_mobile) {
                    return [
                        'status' => 'error',
                        'message' => 'Your Mobile Number is already Used!'
                    ];
                }
            }
        }

        return [
            'status' => 'success',
            'message' => 'no dublicate found!'
        ];
    }

    public static function repExistsByID(int $rep_id, string $rep_index): array
    {

        $query = "SELECT * FROM `sales_reps` WHERE `rep_id` = ? OR `rep_index` = ? ";
        $resultSet = databaseConnection::executeQuery($query, [$rep_id, $rep_index], 'is');

        if ($resultSet->num_rows > 0) {
            return [
                'status' => 'success',
                'message' => 'dublicate found!'
            ];
        }

        return [
            'status' => 'error',
            'message' => 'No Rep found in ' . $rep_index . ' Index!'
        ];
    }
}
