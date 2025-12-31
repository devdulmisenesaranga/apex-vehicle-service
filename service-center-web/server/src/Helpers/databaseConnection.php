<?php

namespace Helpers;

use config\config;
use mysqli;
use Exception;

class databaseConnection
{
    private static $connection;

    private function __construct()
    {
        // Private constructor to prevent multiple instances
    }

    public static function getConnection()
    {
        if (!isset(self::$connection)) {
            // Load database configuration from config file
            // include '../config/config.php';
            config::connection();

            $host = config::$host;
            $username = config::$username;
            $password = config::$password;
            $database = config::$database;

            // Database connect
            self::$connection = new mysqli($host, $username, $password, $database);

            // Error handling
            if (self::$connection->connect_error) {
                throw new Exception("Database connection failed: " . self::$connection->connect_error);
            }
        }

        return self::$connection;
    }

    public static function beginTransaction(): void
    {
        self::getConnection()->begin_transaction();
    }

    public static function commit(): void
    {
        self::getConnection()->commit();
    }

    public static function rollback(): void
    {
        self::getConnection()->rollback();
    }

    public static function executeQuery(string $query, array $params = [], string $types = ''): mixed
    {
        $connection = self::getConnection();

        // Prepare query
        $statement = $connection->prepare($query);

        // Check for errors in query preparation
        if (!$statement) {
            throw new Exception("Query preparation failed: " . $connection->error);
        }

        // Bind parameters if any
        if (!empty($params)) {
            $statement->bind_param($types, ...$params);
        }

        // Execute prepared statement
        if (!$statement->execute()) {
            throw new Exception("Query execution failed: " . $statement->error);
        }

        // For SELECT queries, get result set
        if (stripos($query, 'SELECT') === 0) {
            $resultSet = $statement->get_result();
            $statement->close();
            return $resultSet;
        }

        // Handle INSERT queries
        if (stripos($query, 'INSERT') === 0) {
            $lastInsertId = $connection->insert_id;
            $affectedRows = $connection->affected_rows;
            $statement->close();
            return [
                'success' => true,
                'last_insert_id' => $lastInsertId,
                'affected_rows' => $affectedRows
            ];
        }

        // Handle UPDATE / DELETE queries
        if (stripos($query, 'UPDATE') === 0 || stripos($query, 'DELETE') === 0) {
            $affectedRows = $connection->affected_rows;
            $statement->close();

            return [
                'success' => ($affectedRows > 0),
                'affected_rows' => $affectedRows
            ];
        }

        $statement->close();
        return true;
    }
}

?>
