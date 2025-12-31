<?php

namespace Models;

use Helpers\databaseConnection;
use Exception;

class WeeklyHours
{
    public static function getAllHours(): array
    {
        try {
            $query = "SELECT * FROM `weekly_hours` ORDER BY FIELD(day_of_week, 'Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday')";
            $resultSet = databaseConnection::executeQuery($query);

            $hours = [];
            while ($row = $resultSet->fetch_assoc()) {
                $hours[] = $row;
            }

            return $hours;
        } catch (Exception $e) {
            error_log("WeeklyHours::getAllHours error: " . $e->getMessage());
            return [];
        }
    }

    public static function updateHours(int $id, string $open_time, string $close_time, int $is_closed): bool
    {
        try {
            $query = "UPDATE `weekly_hours` SET open_time = ?, close_time = ?, is_closed = ? WHERE id = ?";
            $result = databaseConnection::executeQuery(
                $query,
                [$open_time, $close_time, $is_closed, $id],
                'ssii' // types: string, string, int, int
            );

            return $result['success'] && $result['affected_rows'] > 0;
        } catch (\Exception $e) {
            error_log("WeeklyHours::updateHours error: " . $e->getMessage());
            return false;
        }
    }

}
