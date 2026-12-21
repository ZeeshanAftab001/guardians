<?php

namespace App\Console\Commands;

use App\Models\Admin;
use App\Models\RefreshToken;
use Illuminate\Console\Command;

class CreateAdmin extends Command
{
    protected $signature = 'admin:create {email} {--name=Admin}';

    protected $description = 'Create an admin, or reset the password of an existing one';

    public function handle(): int
    {
        $password = (string) $this->secret('Password (at least 12 characters)');

        if (strlen($password) < 12) {
            $this->error('Password must be at least 12 characters.');
            return self::FAILURE;
        }

        $admin = Admin::firstOrNew(['email' => $this->argument('email')]);
        $existed = $admin->exists;

        $admin->name = $this->option('name');
        $admin->password = $password; // hashed by the model cast
        $admin->token_version = ($admin->token_version ?? 0) + 1;
        $admin->save();

        if ($existed) {
            RefreshToken::where('admin_id', $admin->id)->whereNull('revoked_at')->update(['revoked_at' => now()]);
        }

        $this->info($existed ? 'Password updated and old sessions revoked.' : 'Admin created.');

        return self::SUCCESS;
    }
}
