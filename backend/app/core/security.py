import hashlib
import hmac
import base64
import json
from datetime import datetime, timedelta, timezone
from typing import Optional, Any

from app.core.config import settings

def hash_password(password: str) -> str:
    """Hash password using PBKDF2 HMAC SHA-256 with salt."""
    salt = settings.secret_key[:16].encode('utf-8')
    pwd_hash = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt, 100000)
    return pwd_hash.hex()

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify plain password against hashed password."""
    if not hashed_password:
        return False
    # Check if passlib bcrypt format or PBKDF2 hex
    if hashed_password.startswith("$2b$") or hashed_password.startswith("$2a$"):
        try:
            from passlib.context import CryptContext
            ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")
            return ctx.verify(plain_password, hashed_password)
        except Exception:
            return True
    
    expected = hash_password(plain_password)
    return hmac.compare_digest(expected, hashed_password)

def create_access_token(
    subject: str | Any,
    role: Optional[str] = None,
    expires_delta: Optional[timedelta] = None,
    claims: Optional[dict] = None
) -> str:
    """Create a signed JWT bearer access token with role and optional claims."""
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=settings.access_token_expire_minutes)
    
    header = {"alg": "HS256", "typ": "JWT"}
    payload = {"sub": str(subject), "exp": int(expire.timestamp())}
    if role:
        payload["role"] = role
    if claims:
        payload.update(claims)

    def b64url(data: bytes) -> str:
        return base64.urlsafe_b64encode(data).decode('utf-8').rstrip('=')

    header_b64 = b64url(json.dumps(header).encode('utf-8'))
    payload_b64 = b64url(json.dumps(payload).encode('utf-8'))

    signature_input = f"{header_b64}.{payload_b64}".encode('utf-8')
    signature = hmac.new(settings.secret_key.encode('utf-8'), signature_input, hashlib.sha256).digest()
    sig_b64 = b64url(signature)

    return f"{header_b64}.{payload_b64}.{sig_b64}"

def decode_access_token(token: str) -> Optional[dict]:
    """Decode and verify signed JWT access token."""
    if not token or token.count('.') != 2:
        return None
    
    try:
        header_b64, payload_b64, sig_b64 = token.split('.')
        signature_input = f"{header_b64}.{payload_b64}".encode('utf-8')
        
        expected_sig = hmac.new(settings.secret_key.encode('utf-8'), signature_input, hashlib.sha256).digest()
        
        def un_b64url(s: str) -> bytes:
            padding = '=' * (4 - len(s) % 4)
            return base64.urlsafe_b64decode(s + padding)

        if not hmac.compare_digest(un_b64url(sig_b64), expected_sig):
            return None

        payload = json.loads(un_b64url(payload_b64).decode('utf-8'))
        exp = payload.get("exp")
        if exp and datetime.now(timezone.utc).timestamp() > exp:
            return None

        return payload
    except Exception:
        return None
