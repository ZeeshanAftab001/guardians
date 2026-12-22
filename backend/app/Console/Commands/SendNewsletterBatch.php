<?php

namespace App\Console\Commands;

use App\Models\Newsletter;
use App\Services\NewsletterSender;
use Illuminate\Console\Command;

class SendNewsletterBatch extends Command
{
    protected $signature = 'newsletter:send';

    protected $description = 'Send the next batch of the newsletter that is currently sending';

    public function handle(NewsletterSender $sender): int
    {
        $newsletter = Newsletter::where('status', 'sending')->orderBy('id')->first();

        if (! $newsletter) {
            return self::SUCCESS;
        }

        $result = $sender->sendBatch($newsletter);
        $this->info("Sent {$result['sent']}, failed {$result['failed']}, {$result['pending']} left." . ($result['note'] ? " {$result['note']}" : ''));

        return self::SUCCESS;
    }
}
