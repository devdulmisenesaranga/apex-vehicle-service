<?php

require_once '../src/config/config.php';
require_once '../src/Helpers/GeminiHelper.php';

use Helpers\GeminiHelper;

try {
    $reply = GeminiHelper::getReply("Hello, how are you?");
    echo "Reply: " . $reply;
} catch (\Exception $e) {
    echo "Error: " . $e->getMessage();
}
