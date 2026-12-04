// Welcome email sent to new waitlist sign-ups (see ./welcome.js).
// Source: palava-welcome-email.html. The embedded logo was replaced with
// {{logo_url}} (a hosted image, since Gmail blocks embedded images).
// Placeholders: {{first_name}} {{survey_link}} {{unsubscribe_link}} {{logo_url}}

export const WELCOME_SUBJECT = "Welcome to Palava! You're on the list";

export const WELCOME_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>Welcome to Palava</title>
</head>
<body style="margin:0;padding:0;background-color:#000000;font-family:Helvetica,Arial,sans-serif;">
  <!-- Preheader (shows in inbox preview) -->
  <div style="display:none;max-height:0;overflow:hidden;color:#000000;">
    You're on the list! Help us build a better way to send money home. Takes 2 minutes.
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#000000;">
    <tr>
      <td align="center" style="padding:32px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background-color:#111111;border:1px solid #2a2a2a;border-radius:12px;overflow:hidden;">

          <!-- Header -->
          <tr>
            <td align="center" style="background-color:#080808;padding:36px 24px 30px 24px;">
              <img src="{{logo_url}}" width="315" alt="PALAVA" style="display:block;width:315px;max-width:100%;height:auto;border:0;outline:none;text-decoration:none;color:#ffffff;font-size:32px;font-weight:bold;letter-spacing:4px;">
              <div style="font-size:13px;color:#b9a4ff;margin-top:12px;letter-spacing:2px;">SEND MONEY HOME. SIMPLY.</div>
            </td>
          </tr>
          <!-- Accent stripe -->
          <tr>
            <td style="height:4px;background-color:#8B5CF6;line-height:4px;font-size:0;">&nbsp;</td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:36px 32px 8px 32px;color:#e8e8e8;">
              <h1 style="margin:0 0 16px 0;font-size:24px;line-height:1.3;color:#ffffff;">Welcome, {{first_name}}! <span style="color:#B6FF00;">You're on the list.</span></h1>
              <p style="margin:0 0 16px 0;font-size:16px;line-height:1.6;color:#e8e8e8;">
                Thank you for joining the Palava waitlist. We're building a faster, more affordable way to send money from the US to Liberia, with clear fees, fair exchange rates, and payout to mobile money, bank accounts, or cash pickup.
              </p>
              <p style="margin:0 0 24px 0;font-size:16px;line-height:1.6;color:#e8e8e8;">
                Before we launch, we want to hear from you. Our short survey takes about <strong style="color:#B6FF00;">2 minutes</strong>, and your answers will shape what we build.
              </p>
            </td>
          </tr>

          <!-- Button -->
          <tr>
            <td align="center" style="padding:0 32px 32px 32px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" style="background-color:#B6FF00;border-radius:8px;">
                    <a href="{{survey_link}}" target="_blank" style="display:inline-block;padding:15px 34px;font-size:16px;font-weight:bold;color:#000000;text-decoration:none;">Take the 2-minute survey</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- What we'll ask -->
          <tr>
            <td style="padding:0 32px 28px 32px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#1a1325;border-left:4px solid #8B5CF6;border-radius:8px;">
                <tr>
                  <td style="padding:20px 22px;font-size:14px;line-height:1.7;color:#e8e8e8;">
                    <strong style="color:#b9a4ff;">We'll ask you about:</strong><br>
                    &bull; How often you send money to Liberia<br>
                    &bull; Which service you use now, and what you pay<br>
                    &bull; What frustrates you most about sending money<br>
                    &bull; Whether a monthly plan with lower fees would work for you
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Sign-off -->
          <tr>
            <td style="padding:0 32px 32px 32px;font-size:16px;line-height:1.6;color:#e8e8e8;">
              As an early member, you'll be among the first to get access when we launch. We'll keep you posted.
              <br><br>
              With gratitude,<br>
              <strong style="color:#ffffff;">Cherish</strong><br>
              <span style="color:#b9a4ff;">Founder, Palava</span>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="background-color:#000000;border-top:1px solid #2a2a2a;padding:22px 24px;font-size:12px;line-height:1.6;color:#9a9a9a;">
              Questions? Reach us at <a href="mailto:palavasupport@gmail.com" style="color:#B6FF00;">palavasupport@gmail.com</a><br>
              You're receiving this because you joined the Palava waitlist.<br>
              <a href="{{unsubscribe_link}}" style="color:#b9a4ff;">Unsubscribe</a>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;
