<?php

namespace config;

class config
{
    public static $host;
    public static $username;
    public static $password;
    public static $database;

    public static function connection()
    {
        // asign database connection data to class properties in the contructor
        self::$host = "127.0.0.1";
        self::$username = "root";
        self::$password = "";  //password
        self::$database = "vehicle_service_db";  // database name
    }
}

?>