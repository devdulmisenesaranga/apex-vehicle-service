<?php

namespace Helpers;

use Exception;

class PasswordEncrypt
{
    // Hashing password
    public static function hashPassword(string $password): string
    {
        $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
        if ($hashedPassword === false) {
            throw new Exception("Password hashing failed");
        }
        return $hashedPassword;
    }

    // Verify password
    public static function verifyPassword(string $password, string $hashedPassword): bool
    {
        $isVerified = password_verify($password, $hashedPassword);
        if ($isVerified === false) {
            throw new Exception("Verification failed");
        }
        return $isVerified;
    }
}

?>


