<?php

namespace Models;

use Helpers\databaseConnection;

class Status
{

    public static function searchStatus(): array
    {

        $quary = "SELECT * FROM `status` ; ";

        $resultSet = databaseConnection::executeQuery($quary);

        $results = [];

        while ($row = $resultSet->fetch_assoc()) {

            $results[] = $row;
        }

        return [
            'status' => 'success',
            'message' => 'Status Loaded Successfully!',
            'data' => $results
        ];
    }

}

?>
