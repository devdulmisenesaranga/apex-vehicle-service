<?php

// sign in process

header('Access-Control-Allow-Origin: *');  // Allow all origins or specify your front-end URL
header('Access-Control-Allow-Methods: GET, POST, OPTIONS'); // Allow necessary HTTP methods
header('Access-Control-Allow-Headers: Authorization, Content-Type');  // Allow Authorization header and Content-Type

require_once '../src/Controllers/AuthonticationController.php';
require_once '../src/core/autoload.php';

use Controllers\AuthonticationController;

header('Content-Type: application/json');

$controller = new AuthonticationController();
echo $controller->signIn();

?>