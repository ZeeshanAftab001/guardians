<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Mail\Mailables\Headers;

class NewsletterMail extends Mailable
{
    public function __construct(
        public string $subjectLine,
        public string $body,
        public string $unsubscribeUrl,  // the page people click
        public string $oneClickUrl,     // what mail apps POST to for one-click unsubscribe
        public string $orgName,
        public ?string $logoUrl = null,
        public ?string $address = null,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: $this->subjectLine);
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.newsletter',
            text: 'emails.newsletter-text',
            with: ['html' => $this->toHtml($this->body), 'plain' => trim($this->body)],
        );
    }

    public function headers(): Headers
    {
        return new Headers(text: [
            'List-Unsubscribe' => "<{$this->oneClickUrl}>",
            'List-Unsubscribe-Post' => 'List-Unsubscribe=One-Click',
        ]);
    }

    /** Plain text with blank lines between paragraphs → safe HTML. Everything is escaped first. */
    private function toHtml(string $text): string
    {
        $paragraphs = preg_split('/\n\s*\n/', trim($text)) ?: [];

        return collect($paragraphs)->map(function (string $paragraph) {
            $safe = e($paragraph);
            $safe = preg_replace(
                '~(https?://[^\s<]+?)([.,;:!?)]*)(?=\s|$)~i',
                '<a href="$1" style="color:#b57800">$1</a>$2',
                $safe
            );

            return '<p style="margin:0 0 16px;line-height:1.6">' . nl2br($safe, false) . '</p>';
        })->implode('');
    }
}
