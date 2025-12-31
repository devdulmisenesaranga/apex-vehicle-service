<?php

class Validator
{
    // Validate Email
    public static function validateEmail($email)
    {
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return "Invalid email format.";
        }
        return true;
    }

    // Validate Sri Lankan NIC (Old: 9 digits + V/X, New: 12 digits)
    public static function validateNIC($nic)
    {
        if (!preg_match('/^([0-9]{9}[vVxX]|[0-9]{12})$/', $nic)) {
            return "Invalid NIC format. Use 9 digits followed by 'V' or 'X' or 12 digits.";
        }
        return true;
    }

    // Validate Name (Only letters and spaces, min 2 characters)
    public static function validateName($name)
    {
        if (!preg_match('/^[a-zA-Z\s]{2,}$/', $name)) {
            return "Invalid name.";
        }
        return true;
    }

    // Validate Sri Lankan Mobile Number (+94XXXXXXXXX or 0XXXXXXXXX)
    public static function validateMobile($mobile)
    {
        if (!preg_match('/^(?:\+94|0)[1-9][0-9]{8}$/', $mobile)) {
            return "Invalid mobile number. Use +94XXXXXXXXX or 0XXXXXXXXX.";
        }
        return true;
    }
}
