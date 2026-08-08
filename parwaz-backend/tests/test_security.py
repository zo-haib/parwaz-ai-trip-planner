from jose import JWTError
import pytest

from app.core.security import (
    TokenType,
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    verify_password,
)


def test_password_hash_and_verify_roundtrip():
    hashed = hash_password("StrongPass1")
    assert hashed != "StrongPass1"
    assert verify_password("StrongPass1", hashed)
    assert not verify_password("WrongPass1", hashed)


def test_access_token_roundtrip():
    token = create_access_token("user-123")
    payload = decode_token(token)
    assert payload["sub"] == "user-123"
    assert payload["type"] == TokenType.ACCESS.value


def test_refresh_token_roundtrip():
    token, jti, expires_at = create_refresh_token("user-123")
    payload = decode_token(token)
    assert payload["sub"] == "user-123"
    assert payload["type"] == TokenType.REFRESH.value
    assert payload["jti"] == jti


def test_decode_invalid_token_raises():
    with pytest.raises(JWTError):
        decode_token("not-a-real-token")
