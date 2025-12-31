<?php

// Authontication with db section

namespace Models;

use Helpers\databaseConnection;
use Helpers\PasswordEncrypt;
use Models\Status;

class Authontication
{

    public static function searchAuthorization(string $username, string $password): array
    {

        $activeId = array_column(Status::searchStatus()['data'], 'status_id', 'status_name')['Active'] ?? null;

        $query = "SELECT * FROM `user` JOIN `user_type` ON `user`.`user_type_user_type_id` = `user_type`.`user_type_id` JOIN `status` ON `status`.`status_id` = `user`.`status_status_id` WHERE `user_nic` = ? AND status_id = ? ; ";
        $resultSet = databaseConnection::executeQuery($query, [ $username , $activeId ], 'si');

        $passwordVerified = false;

        $results = [];

        if ($resultSet->num_rows > 0) {

            while ($row = $resultSet->fetch_assoc()) {

                $encrptPassword = $row['user_password'];
                $passwordVerified = passwordEncrypt::verifyPassword($password, $encrptPassword);

                if ($passwordVerified) {

                    $results[] = $row;

                } else {

                    return [
                        'status' => 'error',
                        'message' => $resultSet,
                        'data' => ''
                    ];

                }

            }

            return [
                'status' => 'success',
                'message' => 'Login Successfully!',
                'data' => $results
            ];
        }
        return [
            'status' => 'error',
            'message' => 'Username or Password must be Wrong!'
        ];
    }
}

?>
