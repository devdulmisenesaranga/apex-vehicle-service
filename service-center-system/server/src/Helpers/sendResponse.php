<?php

namespace Helpers;

// header('Access-Control-Allow-Origin: *');  // Allow all origins or specify your front-end URL
// header('Access-Control-Allow-Methods: GET, POST, OPTIONS'); // Allow necessary HTTP methods
// header('Access-Control-Allow-Headers: Authorization, Content-Type');  // Allow Authorization header and Content-Type

class sendResponse
{

    public static function getResponse($response)
    {
        $jsonResponse = json_encode($response);
        echo $jsonResponse;
        exit();
    }
}

?>