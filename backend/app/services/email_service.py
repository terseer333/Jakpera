import html
import logging
import re

import httpx

from app.config import Settings
from app.schemas.contact import ContactRequest

logger = logging.getLogger(__name__)

RESEND_EMAILS_URL = "https://api.resend.com/emails"
_HTML_TAG_RE = re.compile(r"<[^>]+>")


class EmailDeliveryError(Exception):
    """Raised when the email provider rejects or fails to deliver a message."""


def sanitize_plain_text(value: str) -> str:
    """Strip HTML tags and escape special HTML characters for plain-text output."""
    stripped = _HTML_TAG_RE.sub("", value)
    return html.escape(stripped, quote=False).strip()


async def send_contact_email(payload: ContactRequest, settings: Settings) -> None:
    if not settings.resend_api_key.strip() or not settings.contact_to_email.strip():
        logger.error("Contact email attempted without required Resend configuration")
        raise EmailDeliveryError("Could not send message")

    safe_name = sanitize_plain_text(payload.name).replace("\r", " ").replace("\n", " ")
    safe_message = sanitize_plain_text(payload.message)

    body_text = (
        f"New portfolio contact message\nFrom: {safe_name} <{payload.email}>\n\n{safe_message}\n"
    )

    resend_payload = {
        "from": settings.contact_from_email,
        "to": [settings.contact_to_email],
        "reply_to": str(payload.email),
        "subject": f"Portfolio: message from {safe_name}",
        "text": body_text,
    }

    headers = {
        "Authorization": f"Bearer {settings.resend_api_key.strip()}",
        "Content-Type": "application/json",
    }

    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.post(RESEND_EMAILS_URL, json=resend_payload, headers=headers)
            resp.raise_for_status()
    except httpx.HTTPError as exc:
        logger.warning("Resend email delivery failed (%s)", type(exc).__name__)
        raise EmailDeliveryError("Could not send message") from exc

    logger.info("Contact message forwarded successfully")
