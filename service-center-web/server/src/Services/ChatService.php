<?php

namespace Services;

use Models\Chat;

class ChatService
{
    public function addMessage(string $customer_id, string $sender, string $message): array
    {
        return Chat::insertMessage($customer_id, $sender, $message);
    }

    public function getMessages(string $customer_id): array
    {
        return Chat::getMessages($customer_id);
    }
}
