<?php

namespace Services;

use Models\User as ModelsUser;

class UserService
{

    public function searchUsers(): array
    {
        return ModelsUser::searchUsers();
    }

    public function searchAdmins(): array
    {
        return ModelsUser::searchAdmins();
    }

    public function searchUserforLogin(string $user_nic, string $user_password): array
    {
        return ModelsUser::userExistsforLogin($user_nic, $user_password);
    }

    public function addUser( string $user_name, int $user_type_id, string $user_nic, string $user_email, string $user_password, string $user_description , int $user_id ): array
    {

        $response = ModelsUser::userExistsByDetails($user_nic, $user_email, 0);

        if ($response['status'] === "error") {
            return $response;
        }

        return ModelsUser::insertUser( $user_name, $user_type_id, $user_nic, $user_email, $user_password, $user_description , $user_id );
    }

    public function updateUser( $user_name, $user_type_id, $user_nic, $user_email, $user_password, $user_description, $status_status_id, $user_id, $admin_user_id ): array
    {

        $response = ModelsUser::userExistsByID($user_id);
        if ($response['status'] === "error") {
            return $response;
        }

        $response = ModelsUser::userExistsByDetails($user_nic, $user_email, $user_id);

        if ($response['status'] === "error") {
            return $response;
        }

        return ModelsUser::updateUser( $user_name, $user_type_id, $user_nic, $user_email, $user_password, $user_description, $status_status_id, $user_id,  $admin_user_id );
    }

    public function updateUserPassword( string $user_old_password, string $user_new_password, int $user_id, int $admin_user_id ): array
    {

        return ModelsUser::updateUserPassword( $user_old_password, $user_new_password, $user_id, $admin_user_id );
    }

    public function deOrActiveUser(int $user_id, int $status_status_id , int $admin_user_id): array
    {

        $response = ModelsUser::userExistsByID($user_id);
        if ($response['status'] === "error") {
            return $response;
        }

        return ModelsUser::deOrActiveUser($user_id, $status_status_id , $admin_user_id);
    }
}
