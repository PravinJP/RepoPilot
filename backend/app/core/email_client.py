import requests
from app.core.config import settings

BREVO_API_URL = "https://api.brevo.com/v3/smtp/email"


def send_password_reset_email(to_email: str, reset_token: str) -> bool:
    """Send password reset email via Brevo HTTPS API (bypasses Render SMTP block)."""
    if not settings.brevo_api_key:
        print("WARNING: BREVO_API_KEY not set. Skipping email send.")
        return False

    reset_link = f"https://your-vercel-url.vercel.app/reset-password?token={reset_token}"

    payload = {
        "sender": {"email": settings.email_from, "name": "RepoPilot"},
        "to": [{"email": to_email}],
        "subject": "Reset your RepoPilot password",
        "htmlContent": f"""
        <html>
        <body style="font-family: Arial, sans-serif; background: #050505; color: #f4f4f5; padding: 24px;">
            <h2 style="color: #3b82f6;">Reset your password</h2>
            <p>You requested a password reset for your RepoPilot account.</p>
            <p>Click the link below to set a new password. This link expires in 1 hour.</p>
            <p><a href="{reset_link}" style="color: #3b82f6;">Reset Password</a></p>
            <p style="color: #888888; font-size: 12px;">If you did not request this, ignore this email.</p>
        </body>
        </html>
        """,
    }

    try:
        response = requests.post(
            BREVO_API_URL,
            headers={
                "api-key": settings.brevo_api_key,
                "Content-Type": "application/json",
            },
            json=payload,
            timeout=10,
        )
        response.raise_for_status()
        print(f"Password reset email sent to {to_email}")
        return True
    except Exception as e:
        print(f"Failed to send email: {e}")
        return False