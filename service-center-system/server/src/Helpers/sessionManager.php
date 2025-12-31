<?php 
class SessionManager
{
    private const SESSION_LIFETIME = 259200; // 72 hours in seconds (72 * 60 * 60)
    
    // Start the session if not already started
    private static function startSession()
    {
        if (session_status() === PHP_SESSION_NONE) {
            // Set session lifetime
            ini_set('session.gc_maxlifetime', self::SESSION_LIFETIME);
            session_set_cookie_params(self::SESSION_LIFETIME);
            session_start();
        }
    }

    // Set session details with timestamp
    public static function setSession($key, $value)
    {
        self::startSession();
        $_SESSION[$key] = $value;
        $_SESSION['last_activity'] = time();
    }

    // Get session details with expiration check
    public static function getSession($key)
    {
        self::startSession();
        
        if (!isset($_SESSION['last_activity'])) {
            return null;
        }

        // Check if session has expired (72 hours)
        if (time() - $_SESSION['last_activity'] > self::SESSION_LIFETIME) {
            self::destroySession();
            return null;
        }

        // Update last activity time
        $_SESSION['last_activity'] = time();
        return $_SESSION[$key] ?? null;
    }

    // Check if user is logged in with valid session
    public static function isLoggedIn()
    {
        self::startSession();
        
        if (!isset($_SESSION['user_id']) || !isset($_SESSION['last_activity'])) {
            return false;
        }

        // Check if session has expired
        if (time() - $_SESSION['last_activity'] > self::SESSION_LIFETIME) {
            self::destroySession();
            return false;
        }

        // Update last activity time
        $_SESSION['last_activity'] = time();
        return true;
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
        setcookie(session_name(), '', time() - 3600); // Delete the session cookie
    }
}


?>