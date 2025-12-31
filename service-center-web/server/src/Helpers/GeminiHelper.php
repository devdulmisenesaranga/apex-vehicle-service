<?php

namespace Helpers;

use config\config;
use Exception;
use Services\WeeklyHoursService;

class GeminiHelper
{
    public static function getWeeklyHoursString(): string
    {
        $service = new WeeklyHoursService();
        $hours = $service->getWeeklyHours();

        $hoursText = [];
        foreach ($hours as $day) {
            $status = $day['is_closed'] ? 'Closed' : "{$day['open_time']} to {$day['close_time']}";
            $hoursText[] = "{$day['day_of_week']}: $status";
        }

        return implode(", ", $hoursText);
    }

    public static function getReply(string $userMessage): string
    {
        $apiKey = config::$gemini_api_key;
        $endpoint = "https://api.openai.com/v1/chat/completions";

        $currentTime = date("l, F j, Y H:i");
        $weeklyHours = self::getWeeklyHoursString();

        $data = [
            "model" => "gpt-4o-mini", 
            "messages" => [
                [
                    "role" => "system",
                    "content" => "You are the AI assistant for ApexCenter. 
                    - Services offered: Oil Change, Tire Rotation, Brake Inspection, Full Tune-Up.  
                    - Open hours: $weeklyHours 
                    - Current date and time is: $currentTime 
                    - Always respond politely, professionally, and as a knowledgeable representative of ApexCenter.  
                    - If the user asks about services, opening hours, or contact, answer directly using the above info.  
                    - If a user asks something unrelated, politely reject to respond.'"
                ],
                ["role" => "user", "content" => $userMessage]
            ],
            "temperature" => 0.7
        ];

        $ch = curl_init($endpoint);
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            "Content-Type: application/json",
            "Authorization: " . "Bearer $apiKey"
        ]);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));

        $response = curl_exec($ch);
        if ($response === false) {
            throw new Exception("Curl error: " . curl_error($ch));
        }
        curl_close($ch);

        $result = json_decode($response, true);

        if (json_last_error() !== JSON_ERROR_NONE) {
            throw new Exception("JSON decode error: " . json_last_error_msg() . "\nResponse: " . $response);
        }

        // Check if choices exist
        if (!isset($result['choices'][0]['message']['content'])) {
            throw new Exception("No content returned by Gemini API. Raw response: " . $response);
        }

        return $result['choices'][0]['message']['content'];
    }
}
