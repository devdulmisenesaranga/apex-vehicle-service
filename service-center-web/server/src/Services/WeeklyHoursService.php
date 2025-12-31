<?php

namespace Services;

use Models\WeeklyHours as ModelsWeeklyHours;

class WeeklyHoursService
{
    public function getWeeklyHours(): array
    {
        return ModelsWeeklyHours::getAllHours();
    }

    public function updateWeeklyHours(int $id, string $open_time, string $close_time, int $is_closed): bool
    {
        return ModelsWeeklyHours::updateHours($id, $open_time, $close_time, $is_closed);
    }

}
