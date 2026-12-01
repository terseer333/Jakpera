import logging

from fastapi import APIRouter, HTTPException, Request
from slowapi import Limiter

from app.schemas.contact import ContactRequest, ContactResponse
from app.services.email_service import EmailDeliveryError, send_contact_email

logger = logging.getLogger(__name__)


def get_client_ip(request: Request) -> str:
    """Resolve client IP from the right-most X-Forwarded-For entry added by Render's proxy."""
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        ips = [ip.strip() for ip in forwarded.split(",") if ip.strip()]
        if ips:
            return ips[-1]
    if request.client and request.client.host:
        return request.client.host
    return "127.0.0.1"


limiter = Limiter(key_func=get_client_ip)
router = APIRouter(tags=["contact"])


@router.post("/contact", response_model=ContactResponse)
@limiter.limit("5/hour")
async def submit_contact(request: Request, payload: ContactRequest) -> ContactResponse:
    if payload.website.strip():
        logger.info("Honeypot triggered on contact submission; discarding silently")
        return ContactResponse(ok=True)

    try:
        await send_contact_email(payload, request.app.state.settings)
    except EmailDeliveryError as exc:
        raise HTTPException(status_code=502, detail="Could not send message") from exc

    return ContactResponse(ok=True)
