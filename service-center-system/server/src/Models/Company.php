<?php

// company with db section

namespace Models;

use Helpers\databaseConnection;
use Helpers\commonFunctions;

class Company
{
    public static function searchCompanies(): array
    {

        $quary = "SELECT * FROM `company` INNER JOIN `company_type` ON `company_type`.`company_type_id` = `company`.`company_type_company_type_id` ; ";

        $resultSet = databaseConnection::executeQuery($quary);

        $results = [];

        while ($row = $resultSet->fetch_assoc()) {

            $results[] = $row;
        }

        return [
            'status' => 'success',
            'message' => 'Companies Loaded Successfully!',
            'data' => $results
        ];
    }

    public static function searchSpecificCompanies(int $company_id): array
    {

        $quary = "SELECT * FROM `company` INNER JOIN `company_type` ON `company_type`.`company_type_id` = `company`.`company_type_company_type_id` WHERE `company`.`company_id` = ? ; ";

        $resultSet = databaseConnection::executeQuery($quary, [$company_id], 'i');

        $results = [];

        while ($row = $resultSet->fetch_assoc()) {

            $results[] = $row;
        }

        return [
            'status' => 'success',
            'message' => 'Companies Loaded Successfully!',
            'data' => $results
        ];
    }

    public static function searchCompaniesforParts(): array
    {


        $quary = "SELECT * FROM `company` INNER JOIN `company_type` ON `company_type`.`company_type_id` = `company`.`company_type_company_type_id` WHERE `company_type_id` = ? ; ";

        $resultSet = databaseConnection::executeQuery($quary, [1], 'i');

        $results = [];

        while ($row = $resultSet->fetch_assoc()) {

            $results[] = $row;
        }

        return [
            'status' => 'success',
            'message' => 'Companies for Parts Loaded Successfully!',
            'data' => $results
        ];
    }

    public static function searchCompaniesforVehicles(): array
    {



        $quary = "SELECT * FROM `company` INNER JOIN `company_type` ON `company_type`.`company_type_id` = `company`.`company_type_company_type_id` WHERE `company_type_id` = ? ; ";

        $resultSet = databaseConnection::executeQuery($quary, [2], 'i');

        $results = [];

        while ($row = $resultSet->fetch_assoc()) {

            $results[] = $row;
        }

        return [
            'status' => 'success',
            'message' => 'Companies for Vehicles Loaded Successfully!',
            'data' => $results
        ];
    }


    public static function insertCompany(string $company_name, int $company_type_id, int $company_status_id, int $user_id): array
    {

        $query = "INSERT INTO `company` (`company_name`,`company_type_company_type_id`,`company_reg_date`,`status_status_id`) VALUES (?,?,?,?)";
        $resultSet = databaseConnection::executeQuery($query, [$company_name, $company_type_id, commonFunctions::getCurrentDateTime(), $company_status_id], 'sisi');

        // apply these to others
        $newValue = json_encode(['company_name' => $company_name, 'company_type_company_type_id' => $company_type_id, 'status_status_id' => $company_status_id], JSON_UNESCAPED_UNICODE);

        Audit::insertAudit($user_id, "ADD", "company", "Company ID: {$resultSet['last_insert_id']}", "NULL", $newValue);

        return [
            'status' => 'success',
            'message' => 'Company Added Successfully!'
        ];
    }

    public static function updateCompany(int $company_id, string $company_name, int $company_type_id, int $company_status_id, int $user_id ): array
    {

        $oldCompanyData = self::searchSpecificCompanies($company_id);
        $oldData = $oldCompanyData['data'][0] ?? null;

        if (!$oldData) {
            return [
                'status' => 'error',
                'message' => 'Company not found!'
            ];
        }

        $oldValues = [
            'company_name' => $oldData['company_name'],
            'company_type_company_type_id' => $oldData['company_type_company_type_id'],
            'status_status_id' => $oldData['status_status_id']
        ];

        $newValues = [
            'company_name' => $company_name,
            'company_type_company_type_id' => $company_type_id,
            'status_status_id' => $company_status_id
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

        $query = "UPDATE `company` SET `company_name` = ?, `company_type_company_type_id` = ?, `status_status_id` = ? WHERE `company_id` = ?";
        databaseConnection::executeQuery($query, [$company_name, $company_type_id, $company_status_id, $company_id], 'siii');

        $oldValueStr = json_encode($changedOld, JSON_UNESCAPED_UNICODE);
        $newValueStr = json_encode($changedNew, JSON_UNESCAPED_UNICODE);

        Audit::insertAudit($user_id, "UPDATE", "Company", $company_id, $oldValueStr, $newValueStr);

        return [
            'status' => 'success',
            'message' => 'Company Updated Successfully!'
        ];
    }

    public static function deOrActiveCompany(int $company_id, int $company_status_id, int $user_id ): array
    {

        $oldDataResult = self::searchSpecificCompanies($company_id);
        $oldData = $oldDataResult['data'][0] ?? null;

        if (!$oldData) {
            return [
                'status' => 'error',
                'message' => 'Company not found!'
            ];
        }

        $oldStatusId = $oldData['status_status_id'];
        if ($oldStatusId == $company_status_id) {
            return [
                'status' => 'no-change',
                'message' => 'Company status is already the same.'
            ];
        }

        $query = "UPDATE `company` SET `status_status_id` = ? WHERE `company_id` = ?";
        databaseConnection::executeQuery($query, [$company_status_id, $company_id], 'ii');

        $oldValue = "Status ID: {$oldStatusId}";
        $newValue = "Status ID: {$company_status_id}";

        Audit::insertAudit( $user_id, "UPDATE", "company", $company_id, $oldValue, $newValue );

        return [
            'status' => 'success',
            'message' => 'Company Status Change Successfully!'
        ];
    }

    public static function companyExistsByDetails(string $company_name, int $company_type_id): array
    {

        $query = "SELECT * FROM `company` WHERE `company_name` = ? AND `company_type_company_type_id`= ? ";
        $resultSet = databaseConnection::executeQuery($query, [$company_name, $company_type_id], 'si');


        if ($resultSet->num_rows > 0) {

            while ($row = $resultSet->fetch_assoc()) {

                if ($row['company_name'] === $company_name) {
                    return [
                        'status' => 'error',
                        'message' => 'Your Company Name is already Used!'
                    ];
                }
            }
        }

        return [
            'status' => 'success',
            'message' => 'no dublicate found!'
        ];
    }

    public static function companyExistsByID(int $company_id): array
    {

        $query = "SELECT * FROM `company` WHERE `company_id` = ? ; ";
        $resultSet = databaseConnection::executeQuery($query, [$company_id], 'i');

        if ($resultSet->num_rows > 0) {
            return [
                'status' => 'success',
                'message' => 'dublicate found!'
            ];
        }

        return [
            'status' => 'error',
            'message' => 'No Registered Company found!'
        ];
    }
}
