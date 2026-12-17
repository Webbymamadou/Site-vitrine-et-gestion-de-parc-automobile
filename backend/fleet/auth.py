import base64
import binascii
import uuid
from django.conf import settings
from django.contrib.auth import get_user_model
from django.core import signing
from django.core.files.base import ContentFile
from rest_framework import authentication, exceptions

from .validators import MAX_UPLOAD_SIZE_BYTES, validate_uploaded_image

TOKEN_SALT = "ambusiness.admin.bearer.v1"

ALLOWED_DATA_URL_EXTS = {
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
}


def generate_admin_token(user) -> str:
    signer = signing.TimestampSigner(salt=TOKEN_SALT)
    return signer.sign(str(user.pk))


def verify_admin_token(raw_token: str):
    max_age = int(getattr(settings, "SESSION_COOKIE_AGE", 900))
    signer = signing.TimestampSigner(salt=TOKEN_SALT)
    try:
        user_pk = signer.unsign(raw_token, max_age=max_age)
    except signing.SignatureExpired as exc:
        raise exceptions.AuthenticationFailed(
            "Session expirée. Veuillez vous reconnecter."
        ) from exc
    except signing.BadSignature as exc:
        raise exceptions.AuthenticationFailed("Jeton d'authentification invalide.") from exc

    User = get_user_model()
    try:
        user = User.objects.get(pk=user_pk)
    except User.DoesNotExist as exc:
        raise exceptions.AuthenticationFailed("Compte utilisateur introuvable.") from exc

    if not user.is_active or not user.is_staff:
        raise exceptions.AuthenticationFailed("Accès réservé aux administrateurs.")

    return user


class AdminBearerAuthentication(authentication.BaseAuthentication):
    keyword = "Bearer"

    def authenticate(self, request):
        auth_header = authentication.get_authorization_header(request).decode("utf-8")
        if not auth_header:
            return None

        parts = auth_header.split()
        if len(parts) != 2 or parts[0].lower() != self.keyword.lower():
            raise exceptions.AuthenticationFailed("En-tête Authorization invalide.")

        user = verify_admin_token(parts[1])
        return (user, parts[1])

    def authenticate_header(self, request):
        return self.keyword


def decode_base64_image(data_url: str) -> ContentFile:
    if not isinstance(data_url, str) or not data_url.startswith("data:image/"):
        raise exceptions.ValidationError("Format d'image invalide.")

    try:
        header, b64_data = data_url.split(",", 1)
    except ValueError as exc:
        raise exceptions.ValidationError("Données image malformées.") from exc

    mime = header.split(";")[0].replace("data:", "").strip().lower()
    ext = ALLOWED_DATA_URL_EXTS.get(mime)
    if not ext:
        raise exceptions.ValidationError(
            "Format non autorisé. Formats acceptés : JPG, PNG, WebP."
        )

    try:
        raw_bytes = base64.b64decode(b64_data, validate=True)
    except (binascii.Error, ValueError) as exc:
        raise exceptions.ValidationError("Encodage image invalide.") from exc

    if len(raw_bytes) > MAX_UPLOAD_SIZE_BYTES:
        raise exceptions.ValidationError("La taille de l'image ne doit pas dépasser 5 Mo.")

    content_file = ContentFile(raw_bytes, name=f"{uuid.uuid4().hex}.{ext}")
    try:
        validate_uploaded_image(content_file)
    except Exception as exc:
        raise exceptions.ValidationError(str(exc)) from exc

    content_file.seek(0)
    return content_file
