<?php

// add Appointment details process

require_once '../src/Controllers/AppointmentController.php';
require_once '../src/core/autoload.php';

use Controllers\AppointmentController;

header('Content-Type: application/json');

$controller = new AppointmentController();
echo $controller->addAppointment();

?>