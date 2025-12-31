<?php

require_once '../src/Controllers/ChatController.php';
require_once '../src/core/autoload.php';

use Controllers\ChatController;

header('Content-Type: application/json');

$controller = new ChatController();
echo $controller->addMessage();
