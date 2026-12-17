import base64
import binascii
from io import BytesIO
import os
import re
import uuid
from django.core.exceptions import ValidationError
from django.core.files.base import ContentFile
from PIL import Image, UnidentifiedImageError

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
ALLOWED_PIL_FORMATS = {"JPEG", "PNG", "WEBP"}
MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024  # 5 Mo

LOCAL_SENEGAL_RE = re.compile(r"^(7[05678]|33)\d{7}$")
INTL_SENEGAL_RE = re.compile(r"^(\+221|00221)(7[05678]|33)\d{7}$")
INTL_GENERAL_RE = re.compile(r"^(\+|00)[1-9]\d{7,14}$")
DATA_URL_IMAGE_RE = re.compile(
    r"^data:image/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=\s]+)$",
    re.IGNORECASE,
)


def validate_phone_number(value: str) -> str:
    cleaned = re.sub(r"[\s().-]", "", str(value or "").strip())
    if not cleaned:
        raise ValidationError("Le numéro de téléphone est obligatoire.")

    if (
        LOCAL_SENEGAL_RE.match(cleaned)
        or INTL_SENEGAL_RE.match(cleaned)
        or INTL_GENERAL_RE.match(cleaned)
    ):
        return cleaned

    raise ValidationError(
        "Numéro de téléphone invalide. Format attendu : sénégalais (ex. 77 123 45 67) ou international (ex. +221 77 123 45 67)."
    )


def validate_uploaded_image(uploaded_file) -> None:
    if not uploaded_file:
        return

    if uploaded_file.size > MAX_UPLOAD_SIZE_BYTES:
        raise ValidationError("La taille de l'image ne doit pas dépasser 5 Mo.")

    ext = os.path.splitext(uploaded_file.name)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise ValidationError(
            "Format de fichier non autorisé. Formats acceptés : JPG, PNG, WebP."
        )

    try:
        uploaded_file.seek(0)
        with Image.open(uploaded_file) as img:
            img.verify()
            if img.format not in ALLOWED_PIL_FORMATS:
                raise ValidationError("Contenu image invalide (JPG, PNG ou WebP requis).")
    except (UnidentifiedImageError, OSError):
        raise ValidationError("Le fichier téléversé n'est pas une image valide.")
    finally:
        uploaded_file.seek(0)


def decode_data_url_image(data_url: str) -> ContentFile:
    match = DATA_URL_IMAGE_RE.match(str(data_url or "").strip())
    if not match:
        raise ValidationError(
            "Format d'image invalide. Formats acceptés : JPG, PNG ou WebP."
        )

    ext = match.group(1).lower()
    if ext == "jpg":
        ext = "jpeg"
    b64_payload = re.sub(r"\s+", "", match.group(2))

    try:
        raw_bytes = base64.b64decode(b64_payload, validate=True)
    except (binascii.Error, ValueError) as exc:
        raise ValidationError("Données d'image encodées invalides.") from exc

    if len(raw_bytes) > MAX_UPLOAD_SIZE_BYTES:
        raise ValidationError("La taille de l'image ne doit pas dépasser 5 Mo.")

    try:
        with Image.open(BytesIO(raw_bytes)) as img:
            img.verify()
            if img.format not in ALLOWED_PIL_FORMATS:
                raise ValidationError("Contenu image invalide (JPG, PNG ou WebP requis).")
    except (UnidentifiedImageError, OSError) as exc:
        raise ValidationError("Le fichier envoyé n'est pas une image valide.") from exc

    filename = f"photo_{uuid.uuid4().hex[:12]}.{ext}"
    return ContentFile(raw_bytes, name=filename)
