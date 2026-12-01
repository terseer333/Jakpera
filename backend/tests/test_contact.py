import json

import httpx
import respx


@respx.mock
def test_contact_success_sanitizes_html(client):
    resend_route = respx.post("https://api.resend.com/emails").mock(
        return_value=httpx.Response(200, json={"id": "msg_123"})
    )

    response = client.post(
        "/api/contact",
        json={
            "name": "Ada <b>Lovelace</b>",
            "email": "ada@example.com",
            "message": "Hello Jiimy & team, <script>alert(1)</script> let's collaborate on an API!",
            "website": "",
        },
    )

    assert response.status_code == 200
    assert response.json() == {"ok": True}
    assert resend_route.call_count == 1

    sent_payload = json.loads(resend_route.calls[0].request.content)
    assert sent_payload["reply_to"] == "ada@example.com"
    assert sent_payload["subject"] == "Portfolio: message from Ada Lovelace"
    assert "<script>" not in sent_payload["text"]
    assert "<b>" not in sent_payload["text"]
    assert "Jiimy & team" in sent_payload["text"]
    assert "&amp;" not in sent_payload["text"]


@respx.mock
def test_contact_honeypot_discards_silently(client):
    resend_route = respx.post("https://api.resend.com/emails").mock(
        return_value=httpx.Response(200, json={"id": "msg_123"})
    )

    response = client.post(
        "/api/contact",
        json={
            "name": "Spam Bot",
            "email": "bot@example.com",
            "message": "Buy my questionable product right now please.",
            "website": "https://spam.example.com",
        },
    )

    assert response.status_code == 200
    assert response.json() == {"ok": True}
    assert resend_route.call_count == 0


def test_contact_validation_errors(client):
    response = client.post(
        "/api/contact",
        json={
            "name": "A",
            "email": "not-an-email",
            "message": "too short",
            "website": "",
        },
    )
    assert response.status_code == 422


@respx.mock
def test_contact_provider_failure_returns_502_without_leaking(client):
    respx.post("https://api.resend.com/emails").mock(
        return_value=httpx.Response(401, json={"message": "Invalid secret re_test_key"})
    )

    response = client.post(
        "/api/contact",
        json={
            "name": "Grace Hopper",
            "email": "grace@example.com",
            "message": "Testing provider error handling with safe response.",
            "website": "",
        },
    )
    assert response.status_code == 502
    assert response.json() == {"detail": "Could not send message"}


@respx.mock
def test_contact_rate_limit_enforced_per_forwarded_ip(client):
    respx.post("https://api.resend.com/emails").mock(
        return_value=httpx.Response(200, json={"id": "msg_ok"})
    )

    payload = {
        "name": "Linus Torvalds",
        "email": "linus@example.com",
        "message": "Checking that five messages per hour limit works properly.",
        "website": "",
    }

    # Changing the left-most (client-spoofable) X-Forwarded-For entry must not bypass the limit
    # when the right-most proxy-appended IP stays the same.
    for idx in range(5):
        spoofed_first = f"10.0.0.{idx + 1}"
        res = client.post(
            "/api/contact",
            json=payload,
            headers={"X-Forwarded-For": f"{spoofed_first}, 203.0.113.42"},
        )
        assert res.status_code == 200

    limited = client.post(
        "/api/contact",
        json=payload,
        headers={"X-Forwarded-For": "192.0.2.99, 203.0.113.42"},
    )
    assert limited.status_code == 429

    # Different right-most proxy IP is not rate-limited
    other_res = client.post(
        "/api/contact",
        json=payload,
        headers={"X-Forwarded-For": "10.0.0.1, 198.51.100.77"},
    )
    assert other_res.status_code == 200
