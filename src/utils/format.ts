export function formatFCFA(amount: number): string {
  const rounded = Math.round(Number(amount) || 0);
  const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  return `${formatted} FCFA`;
}

export function validatePhoneNumber(phone: string): { valid: boolean; error?: string; normalized?: string } {
  const cleaned = phone.trim().replace(/[\s().-]/g, '');
  if (!cleaned) {
    return { valid: false, error: 'Le numéro de téléphone est obligatoire.' };
  }

  // Format sénégalais local (9 chiffres commençant par 70, 75, 76, 77, 78 ou 33)
  const localSenegal = /^(7[05678]|33)\d{7}$/;
  // Format international (+221..., 00221..., ou +XX...)
  const intlSenegal = /^(\+221|00221)(7[05678]|33)\d{7}$/;
  const intlGeneral = /^(\+|00)[1-9]\d{7,14}$/;

  if (localSenegal.test(cleaned)) {
    return { valid: true, normalized: `+221${cleaned}` };
  }
  if (intlSenegal.test(cleaned)) {
    const normalized = cleaned.startsWith('00') ? `+${cleaned.slice(2)}` : cleaned;
    return { valid: true, normalized };
  }
  if (intlGeneral.test(cleaned)) {
    const normalized = cleaned.startsWith('00') ? `+${cleaned.slice(2)}` : cleaned;
    return { valid: true, normalized };
  }

  return {
    valid: false,
    error: 'Numéro invalide. Exemple sénégalais : 77 123 45 67 ou +221 77 123 45 67.',
  };
}

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  let digits = whatsappNumber.replace(/[^0-9]/g, '');
  if (digits.length === 9 && /^(7[05678]|33)/.test(digits)) {
    digits = `221${digits}`;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildTelHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, '');
  return `tel:${cleaned}`;
}

export function formatDateFr(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateTimeFr(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_INPUT_SIZE_BYTES = 8 * 1024 * 1024; // 8 Mo avant compression

export async function compressImageFile(file: File): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Format non supporté. Utilisez JPG, PNG ou WebP.');
  }
  if (file.size > MAX_INPUT_SIZE_BYTES) {
    throw new Error('Le fichier dépasse la taille maximale autorisée (8 Mo).');
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Impossible de lire le fichier image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Image corrompue ou invalide.'));
      img.onload = () => {
        const maxWidth = 1024;
        const maxHeight = 768;
        let { width, height } = img;

        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Erreur de traitement graphique.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        // Préférer WebP si supporté, sinon JPEG compressé
        const webpData = canvas.toDataURL('image/webp', 0.78);
        if (webpData.startsWith('data:image/webp')) {
          resolve(webpData);
        } else {
          resolve(canvas.toDataURL('image/jpeg', 0.8));
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
