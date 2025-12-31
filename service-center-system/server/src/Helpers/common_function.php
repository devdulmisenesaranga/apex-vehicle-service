<?php

namespace Helpers;

use DateTime;

class commonFunctions
{

    public static function getCurrentDateTime(): string
    {
        date_default_timezone_set('Asia/Colombo');
        return date('Y-m-d H:i:s');
    }

    public static function getCurrentDate(): string
    {
        date_default_timezone_set('Asia/Colombo');
        return date('Y-m-d');
    }

    public static function validateDateTime($date, $format = 'Y-m-d H:i:s'): bool
    {
        $d = DateTime::createFromFormat($format, $date);
        return $d && $d->format($format) === $date;
    }

    public static function getUserIP()
    {
        if (!empty($_SERVER['HTTP_CLIENT_IP'])) {
            $ip = $_SERVER['HTTP_CLIENT_IP'];
        } elseif (!empty($_SERVER['HTTP_X_FORWARDED_FOR'])) {
            $ip = explode(',', $_SERVER['HTTP_X_FORWARDED_FOR'])[0];
        } else {
            $ip = $_SERVER['REMOTE_ADDR'];
        }
        return $ip;
    }
}
