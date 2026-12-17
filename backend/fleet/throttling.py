from rest_framework.throttling import AnonRateThrottle


class DemandeReservationThrottle(AnonRateThrottle):
    scope = "demandes_public"


class AdminLoginThrottle(AnonRateThrottle):
    scope = "admin_login"
