from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.signing import BadSignature, SignatureExpired, TimestampSigner
from rest_framework import authentication, exceptions

TOKEN_SALT = "ambusiness-admin-bearer-v1"
User = get_user_model()


def create_admin_token(user) -> str:
    signer = TimestampSigner(salt=TOKEN_SALT)
    return signer.sign(str(user.pk))


class AdminBearerAuthentication(authentication.BaseAuthentication):
    keyword = "Bearer"

    def authenticate(self, request):
        auth_header = authentication.get_authorization_header(request).decode("utf-8")
        if not auth_header:
            return None

        parts = auth_header.split()
        if len(parts) != 2 or parts[0].lower() != self.keyword.lower():
            return None

        token = parts[1].strip()
        if not token:
            raise exceptions.AuthenticationFailed("Jeton d'authentification manquant.")

        signer = TimestampSigner(salt=TOKEN_SALT)
        max_age = getattr(settings, "SESSION_COOKIE_AGE", 900)
        try:
            user_id = signer.unsign(token, max_age=max_age)
        except SignatureExpired as exc:
            raise exceptions.AuthenticationFailed(
                "Session expirée après inactivité. Veuillez vous reconnecter."
            ) from exc
        except BadSignature as exc:
            raise exceptions.AuthenticationFailed(
                "Jeton d'authentification invalide."
            ) from exc

        try:
            user = User.objects.get(pk=int(user_id), is_active=True, is_staff=True)
        except (User.DoesNotExist, ValueError) as exc:
            raise exceptions.AuthenticationFailed(
                "Compte administrateur introuvable ou désactivé."
            ) from exc

        return (user, token)

    def authenticate_header(self, request):
        return self.keyword
