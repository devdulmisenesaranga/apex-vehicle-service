<?php

namespace core;

class Request
{

    public static function doGet($key = null, $default = null)
    {
        if (is_null($key)) {
            return $_GET;
        }

        if (is_array($key)) {
            $result = [];
            foreach ($key as $k) {
                $result[$k] = $_GET[$k] ?? $default;
            }
            return $result;
        }

        return $_GET[$key] ?? $default;
    }

    public static function doPost($key = null, $default = null)
    {
        if (is_null($key)) {
            return $_POST;
        }

        if (is_array($key)) {
            $result = [];
            foreach ($key as $k) {
                $result[$k] = $_POST[$k] ?? $default;
            }
            return $result;
        }

        return $_POST[$key] ?? $default;
    }

    public static function doInput()
    {
        return json_decode(file_get_contents('php://input'), true);
    }

    public static function requestHeader(string $key, $default = null)
    {
        $headers = apache_request_headers();
        return $headers[$key] ?? $default;
    }

    public static function requestMethod()
    {
        return $_SERVER['REQUEST_METHOD'];
    }
}
