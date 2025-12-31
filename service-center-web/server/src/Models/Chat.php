<?php

namespace Models;

use Helpers\databaseConnection;
use Exception;

class Chat
{
    public static function insertMessage(string $customer_id, string $sender, string $message): array
    {
        try {
            $query = "INSERT INTO `chat_messages` (`customer_id`, `sender`, `message`) VALUES (?, ?, ?)";
            $result = databaseConnection::executeQuery($query, [$customer_id, $sender, $message], 'sss');

            if (!isset($result['success']) || !$result['success']) {
                throw new Exception('Failed to save chat message');
            }

            return [
                'status' => 'success',
                'message' => 'Message saved successfully!'
            ];
        } catch (Exception $e) {
            return [
                'status' => 'error',
                'message' => $e->getMessage()
            ];
        }
    }

    public static function getMessages(string $customer_id): array
    {
        try {
            $query = "SELECT `sender`, `message` FROM `chat_messages` WHERE `customer_id` = ? ORDER BY `id` ASC";
            $resultSet = databaseConnection::executeQuery($query, [$customer_id], 's');

            $messages = [];
            while ($row = $resultSet->fetch_assoc()) {
                $messages[] = $row;
            }

            return $messages;
        } catch (Exception $e) {
            error_log('Chat::getMessages error: ' . $e->getMessage());
            return [];
        }
    }
}
