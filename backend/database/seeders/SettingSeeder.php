<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

class SettingSeeder extends Seeder
{
    public function run(): void
    {
        // [key, default value, group, type, label]
        $rows = [
            ['site.name', 'The Guardians', 'General', 'text', 'Organization name'],
            ['site.tagline', 'For people, with people', 'General', 'text', 'Tagline'],
            ['site.logo', null, 'General', 'image', 'Logo'],
            ['site.favicon', null, 'General', 'image', 'Favicon'],

            ['contact.email', null, 'Contact', 'text', 'Email'],
            ['contact.phone', null, 'Contact', 'text', 'Phone'],
            ['contact.whatsapp', null, 'Contact', 'text', 'WhatsApp number (e.g. 923001234567)'],
            ['contact.address', null, 'Contact', 'text', 'Address'],

            ['social.facebook', 'https://www.facebook.com/theguardians91', 'Social', 'url', 'Facebook page URL'],
            ['social.instagram', null, 'Social', 'url', 'Instagram URL'],
            ['social.youtube', null, 'Social', 'url', 'YouTube URL'],

            ['pay.easypaisa_title', null, 'Donations', 'text', 'easypaisa account title'],
            ['pay.easypaisa_number', null, 'Donations', 'text', 'easypaisa number'],
            ['pay.bank_name', 'Allied Bank', 'Donations', 'text', 'Bank name'],
            ['pay.bank_title', null, 'Donations', 'text', 'Bank account title'],
            ['pay.bank_number', null, 'Donations', 'text', 'Bank account number'],
            ['pay.bank_iban', null, 'Donations', 'text', 'IBAN'],
            ['donate.note', null, 'Donations', 'textarea', 'Note shown under the donation details'],

            ['about.story', null, 'About', 'textarea', 'Our story'],
            ['about.mission', null, 'About', 'textarea', 'Mission and vision'],
            ['trust.intro', null, 'Transparency', 'textarea', 'Intro text for the Transparency page'],
            ['trust.registered_with', null, 'Transparency', 'text', 'Registered with (authority)'],
            ['trust.registration_number', null, 'Transparency', 'text', 'Registration number'],
        ];

        $rows = collect($rows)->map(fn ($r, $i) => [
            'key' => $r[0], 'value' => $r[1], 'group' => $r[2],
            'type' => $r[3], 'label' => $r[4], 'sort_order' => $i,

        ])->all();

        // Safe to re-run: existing keys (and the values admins edited) are left alone,
        // and any new keys you add to this list are inserted.
        Setting::insertOrIgnore($rows);
    }
}
