<?php

namespace Models;

use Helpers\databaseConnection;
use Helpers\commonFunctions;
use Helpers\PasswordEncrypt;
use Models\Status;

class User
{

    public static function searchUsers(): array
    {

        $quary = "SELECT * FROM `user` INNER JOIN `user_type` ON `user`.`user_type_user_type_id` = `user_type`.`user_type_id` JOIN `status` ON `status`.`status_id` = `user`.`status_status_id` ORDER BY `user_id` DESC; ";

        $resultSet = databaseConnection::executeQuery($quary);

        $results = [];

        while ($row = $resultSet->fetch_assoc()) {

            $results[] = $row;
        }

        return [
            'status' => 'success',
            'message' => 'Users Loaded Successfully!',
            'data' => $results
        ];
    }

    public static function searchAdmins(): array
    {

        $quary = "SELECT * FROM `user` INNER JOIN `user_type` ON `user`.`user_type_user_type_id` = `user_type`.`user_type_id` JOIN `status` ON `status`.`status_id` = `user`.`status_status_id` WHERE `user_type_id` != ? ORDER BY `user_id` DESC; ";

        $resultSet = databaseConnection::executeQuery($quary, [1], 'i');

        $results = [];

        while ($row = $resultSet->fetch_assoc()) {

            $results[] = $row;
        }

        return [
            'status' => 'success',
            'message' => 'Users Loaded Successfully!',
            'data' => $results
        ];
    }

    public static function searchSpecificUsers(int $user_id): array
    {

        $quary = "SELECT * FROM `user` INNER JOIN `user_type` ON `user`.`user_type_user_type_id` = `user_type`.`user_type_id` JOIN `status` ON `status`.`status_id` = `user`.`status_status_id` WHERE `user`.`user_id` = ? ; ";

        $resultSet = databaseConnection::executeQuery($quary, [$user_id], 'i');

        $results = [];

        while ($row = $resultSet->fetch_assoc()) {

            $results[] = $row;
        }

        return [
            'status' => 'success',
            'message' => 'Users Loaded Successfully!',
            'data' => $results
        ];
    }

    public static function insertUser(string $user_name, int $user_type_id, string $user_nic, string $user_email, string $user_password, string $user_description, int $user_id): array
    {

        $activeId = array_column(Status::searchStatus()['data'], 'status_id', 'status_name')['Active'] ?? null;

        $newPassword = passwordEncrypt::hashPassword($user_password);

        $query = "INSERT INTO `user` (`user_name`,`user_type_user_type_id`,`user_nic`,`user_email`,`user_password`,`user_reg_date`,`user_description`,`status_status_id`) VALUES (?,?,?,?,?,?,?,?);";
        $resultSet = databaseConnection::executeQuery($query, [$user_name, $user_type_id, $user_nic, $user_email, $newPassword, commonFunctions::getCurrentDateTime(), $user_description, $activeId], 'sisssssi');

        Audit::insertAudit($user_id, "ADD", "User", $resultSet['last_insert_id'], "NULL", "User name: {$user_name}, UserType ID: {$user_type_id}, User NIC: {$user_nic}, User Email: {$user_email}, user_password: ENCRYPTED_NEW_PASSWORD, User Description: {$user_description}");

        return [
            'status' => 'success',
            'message' => 'User Added Successfully!'
        ];
    }

    public static function updateUser( string $user_name, int $user_type_id, string $user_nic, string $user_email, ?string $user_password, string $user_description, int $status_status_id, int $user_id, int $admin_user_id ): array {

        $oldUserData = self::searchSpecificUsers($user_id);
        $oldData = $oldUserData['data'][0] ?? null;

        $results = [];

        if (!$oldData) {
            return [
                'status' => 'error',
                'message' => 'User not found!',
                'data' => $results
            ];
        }

        $oldValues = [
            'user_name' => $oldData['user_name'],
            'user_type_user_type_id' => $oldData['user_type_user_type_id'],
            'user_nic' => $oldData['user_nic'],
            'user_email' => $oldData['user_email'],
            'user_password' => $oldData['user_password'],        // encrypted
            'user_description' => $oldData['user_description'],
            'status_status_id' => $oldData['status_status_id']
        ];

        $updatePassword = !empty($user_password);
        $newPassword = $updatePassword ? passwordEncrypt::hashPassword($user_password) : $oldData['user_password'];

        $newValues = [
            'user_name' => $user_name,
            'user_type_user_type_id' => $user_type_id,
            'user_nic' => $user_nic,
            'user_email' => $user_email,
            'user_password' => $newPassword,
            'user_description' => $user_description,
            'status_status_id' => $status_status_id
        ];

        $changedOld = [];
        $changedNew = [];

        

        foreach ($newValues as $key => $newValue) {
            $oldValue = $oldValues[$key];

            if ($key === 'user_password') {
                if ($updatePassword && !passwordEncrypt::verifyPassword($user_password, $oldValue)) {
                    $changedOld[$key] = '[ENCRYPTED_OLD_PASSWORD]';
                    $changedNew[$key] = '[ENCRYPTED_NEW_PASSWORD]';
                }
            } elseif ($oldValue != $newValue) {
                $changedOld[$key] = $oldValue;
                $changedNew[$key] = $newValue;
            }
        }

        if (empty($changedOld)) {
            return [
                'status' => 'error',
                'message' => 'No fields were changed.',
                'data' => $results
            ];
        }

        if ($updatePassword) {

            $query = "UPDATE `user` SET `user_name` = ?, `user_type_user_type_id` = ?, `user_nic` = ?, `user_email` = ?, `user_password` = ?, `user_description` = ?, `status_status_id` = ? WHERE `user_id` = ?";
            $params = [$user_name, $user_type_id, $user_nic, $user_email, $newPassword, $user_description, $status_status_id, $user_id];
            $types = 'sissssii';
            
        } else {

            $query = "UPDATE `user` SET `user_name` = ?, `user_type_user_type_id` = ?, `user_nic` = ?, `user_email` = ?, `user_description` = ?, `status_status_id` = ? WHERE `user_id` = ?";
            $params = [$user_name, $user_type_id, $user_nic, $user_email, $user_description, $status_status_id, $user_id];
            $types = 'sisssii';

        }

        databaseConnection::executeQuery($query, $params, $types);

        $oldValueStr = json_encode($changedOld, JSON_UNESCAPED_UNICODE);
        $newValueStr = json_encode($changedNew, JSON_UNESCAPED_UNICODE);

        Audit::insertAudit($admin_user_id, "UPDATE", "user", $user_id, $oldValueStr, $newValueStr);

        $querySelect = "SELECT * FROM `user` JOIN `user_type` ON `user`.`user_type_user_type_id` = `user_type`.`user_type_id` JOIN `status` ON `status`.`status_id` = `user`.`status_status_id` WHERE `user_id` = ?;";
        $resultSet = databaseConnection::executeQuery($querySelect, [$user_id], 'i');

        $results = [];
        if ($resultSet->num_rows > 0) {
            while ($row = $resultSet->fetch_assoc()) {
                $results[] = $row;
            }
        }

        return [
            'status' => 'success',
            'message' => 'User Updated Successfully!',
            'data' => $results
        ];

    }


    public static function updateUserPassword(string $user_old_password, string $user_new_password, int $user_id, int $admin_user_id): array
    {

        $userData = self::searchSpecificUsers($user_id);
        $oldData = $userData['data'][0] ?? null;

        if (!$oldData) {
            return [
                'status' => 'error',
                'message' => 'User not found!'
            ];
        }

        $oldHashedPassword = $oldData['user_password'];

        if (!passwordEncrypt::verifyPassword($user_old_password, $oldHashedPassword)) {
            return [
                'status' => 'error',
                'message' => 'Old password is incorrect!'
            ];
        }

        $newHashedPassword = passwordEncrypt::hashPassword($user_new_password);

        $query = "UPDATE `user` SET `user_password` = ? WHERE `user_id` = ?";
        databaseConnection::executeQuery($query, [$newHashedPassword, $user_id], 'si');

        $oldValueStr = json_encode(['user_password' => '[ENCRYPTED_OLD_PASSWORD]'], JSON_UNESCAPED_UNICODE);
        $newValueStr = json_encode(['user_password' => '[ENCRYPTED_NEW_PASSWORD]'], JSON_UNESCAPED_UNICODE);

        Audit::insertAudit($admin_user_id, "UPDATE", "user", $user_id, $oldValueStr, $newValueStr);

        return [
            'status' => 'success',
            'message' => 'Password updated successfully!'
        ];
    }
// ophex
    public static function deOrActiveUser(int $user_id, int $status_status_id, int $admin_user_id): array
    {

        $oldUserData = self::searchSpecificUsers($user_id);
        $oldData = $oldUserData['data'][0] ?? null;

        if (!$oldData) {
            return [
                'status' => 'error',
                'message' => 'User not found!'
            ];
        }

        $oldStatus = $oldData['status_status_id'];

        if ($oldStatus == $status_status_id) {
            return [
                'status' => 'no-change',
                'message' => 'User status is already the same.'
            ];
        }

        // $query = "DELETE FROM `user` WHERE `user_id` = ?;";
        $query = "UPDATE `user` SET `status_status_id` = ? WHERE `user_id` = ?";
        databaseConnection::executeQuery($query, [$status_status_id, $user_id], 'ii');

        $oldValueStr = "Status ID: {$oldStatus}";
        $newValueStr = "Status ID: {$status_status_id}";

        Audit::insertAudit($admin_user_id, "UPDATE", "user", (string)$user_id, $oldValueStr, $newValueStr);

        return [
            'status' => 'success',
            'message' => 'User Status Changed Successfully!'
        ];
    }

    public static function userExistsByDetails(string $user_nic, string $user_email, int $user_id): array
    {

        if ($user_id == 0) {
            $query = "SELECT * FROM `user` WHERE `user_nic` = ? OR `user_email` = ? ; ";
            $resultSet = databaseConnection::executeQuery($query, [$user_nic, $user_email], 'ss');
        } else {
            $query = "SELECT * FROM `user` WHERE (`user_nic` = ? OR `user_email` = ?) AND `user_id`!=? ; ";
            $resultSet = databaseConnection::executeQuery($query, [$user_nic, $user_email, $user_id], 'ssi');
        }


        if ($resultSet->num_rows > 0) {

            while ($row = $resultSet->fetch_assoc()) {

                if ($row['user_nic'] === $user_nic) {
                    return [
                        'status' => 'error',
                        'message' => 'Your NIC is already Used!'
                    ];
                }

                if ($row['user_email'] === $user_email) {
                    return [
                        'status' => 'error',
                        'message' => 'Your Email is already Used!'
                    ];
                }
            }
        }

        return [
            'status' => 'success',
            'message' => 'no dublicate found!'
        ];
    }

    public static function userExistsByID(int $user_id): array
    {

        $query = "SELECT * FROM `user` WHERE `user_id` = ? ; ";
        $resultSet = databaseConnection::executeQuery($query, [$user_id], 'i');

        if ($resultSet->num_rows > 0) {
            return [
                'status' => 'success',
                'message' => 'dublicate found!'
            ];
        }

        return [
            'status' => 'error',
            'message' => 'No Registered User found!'
        ];
    }

    public static function userExistsforLogin(string $user_nic, string $user_password): array
    {

        $quary = "SELECT * FROM `user` INNER JOIN `user_type` ON `user`.`user_type_user_type_id` = `user_type`.`user_type_id` WHERE `user_nic` = ? AND `user_password` = ? ; ";

        $resultSet = databaseConnection::executeQuery($quary, [$user_nic,  $user_password], 'ss');

        $results = [];

        if ($resultSet->num_rows > 1) {

            while ($row = $resultSet->fetch_assoc()) {

                $results[] = $row;
            }

            return [
                'status' => 'success',
                'message' => 'User Loaded Successfully!',
                'data' => $results
            ];
        } else {

            return [
                'status' => 'error',
                'message' => 'Incorrect User NIC or Password!',
                'data' => null
            ];
        }
    }
}
