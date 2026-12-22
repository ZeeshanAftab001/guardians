<?php

use Illuminate\Support\Facades\Schedule;

Schedule::command('model:prune')->daily();
Schedule::command('newsletter:send')->everyMinute()->withoutOverlapping(5);
