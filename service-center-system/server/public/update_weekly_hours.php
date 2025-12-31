<?php

require_once '../src/Controllers/WeeklyHoursController.php';
require_once '../src/core/autoload.php';

use Controllers\WeeklyHoursController;

header('Content-Type: application/json');

$controller = new WeeklyHoursController();
echo $controller->updateWeeklyHours();
