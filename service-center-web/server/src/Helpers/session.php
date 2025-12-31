<?php

class SessionManager
{
    // Start the session if not already started
    private static function startSession()
    {
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }
    }

    // Set session details
    public static function setSession($key, $value)
    {
        self::startSession();
        $_SESSION[$key] = $value;
    }

    // Get session details
    public static function getSession($key)
    {
        self::startSession();
        return $_SESSION[$key] ?? null;
    }

    // Remove details from session
    public static function removeSession($key)
    {
        self::startSession();
        unset($_SESSION[$key]);
    }

    // Destroy the entire session
    public static function destroySession()
    {
        self::startSession();
        session_unset();
        session_destroy();
    }
}
