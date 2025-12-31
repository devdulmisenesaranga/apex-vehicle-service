<?php

// add user details process
header('Access-Control-Allow-Origin: *');  // Allow all origins or specify your front-end URL
header('Access-Control-Allow-Methods: GET, POST, OPTIONS'); // Allow necessary HTTP methods
header('Access-Control-Allow-Headers: Authorization, Content-Type');  // Allow Authorization header and Content-Type

require_once '../src/Controllers/UserController.php';
require_once '../src/core/autoload.php';

use Controllers\UserController;

header('Content-Type: application/json');

$controller = new UserController();
echo $controller->addUser();

?>