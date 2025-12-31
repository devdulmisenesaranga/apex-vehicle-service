<?php

namespace Models;

use Helpers\databaseConnection;
use Helpers\commonFunctions;

class Audit
{

    public static function searchAudits(): array
    {

        $quary = "SELECT * FROM `audit` JOIN `user` ON `user`.`user_id` = `audit`.`user_user_id` JOIN `user_type` ON `user_type`.`user_type_id` = `user`.`user_type_user_type_id` ORDER BY `audit`.`audit_id` DESC ; ";

        $resultSet = databaseConnection::executeQuery($quary);

        $results = [];

        while ($row = $resultSet->fetch_assoc()) {

            $results[] = $row;
        }

        return [
            'status' => 'success',
            'message' => 'Audits Loaded Successfully!',
            'data' => $results
        ];

    }

    public static function insertAudit(int $user_id , string $audit_action_type, string $audit_table_name, string $audit_record_id, string $audit_old_value, string $audit_new_value): array
    {
        $query = "INSERT INTO `audit` (`user_user_id`,`audit_action_type`,`audit_table_name`,`audit_record_id`,`audit_old_value`,`audit_new_value`,`audit_ip_address`) VALUES (?,?,?,?,?,?,?)";
        databaseConnection::executeQuery($query, [ $user_id , $audit_action_type,  $audit_table_name, $audit_record_id, $audit_old_value, $audit_new_value, commonFunctions::getUserIP() ], 'issssss');

        return [
            'status' => 'success',
            'message' => 'Audit Added Successfully!'
        ];
        
    }

}

?>
