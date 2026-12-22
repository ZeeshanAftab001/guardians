<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{{ $subjectLine }}</title>
</head>
<body style="margin:0;padding:0;background:#f3f3f3;font-family:Arial,Helvetica,sans-serif;color:#111111">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center" style="padding:24px 12px">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0"
               style="max-width:600px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden">
          <tr>
            <td style="padding:20px 24px;text-align:center;border-bottom:4px solid #f5a300">
              @if ($logoUrl)
                <img src="{{ $logoUrl }}" alt="{{ $orgName }}" height="48" style="height:48px;width:auto">
              @else
                <span style="font-size:22px;font-weight:bold">{{ $orgName }}</span>
              @endif
            </td>
          </tr>
          <tr>
            <td style="padding:28px 24px;font-size:16px">
              <h1 style="margin:0 0 20px;font-size:24px;line-height:1.3">{{ $subjectLine }}</h1>
              {!! $html !!}
            </td>
          </tr>
          <tr>
            <td style="padding:16px 24px;background:#fafafa;font-size:12px;line-height:1.6;color:#666666;text-align:center">
              You are receiving this because you subscribed to updates from {{ $orgName }}.<br>
              @if ($address) {{ $address }}<br> @endif
              <a href="{{ $unsubscribeUrl }}" style="color:#666666">Unsubscribe</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
