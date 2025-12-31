<?php

// delete user details process

require_once '../src/Controllers/UserController.php';
require_once '../src/core/autoload.php';

use Controllers\UserController;

header('Content-Type: application/json');

$controller = new UserController();
echo $controller->deOrActiveUser();

?>