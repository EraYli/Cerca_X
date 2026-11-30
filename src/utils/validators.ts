export interface ValidationResult {
  valid: boolean;
  error?: string;
}

const CONSECUTIVE_CONSONANTS_RE = /[bcdfghjklmnpqrstvwxyzñ]{4,}/i;
const REPEATED_CHAR_RE = /(.)\1{2,}/i;
const KEYBOARD_MASH_TOKENS = [
  "asdf",
  "qwer",
  "zxcv",
  "hjkl",
  "uiop",
  "jkl",
  "fghj",
  "dfgh",
  "sdfg",
  "xcvb",
  "vbnm",
  "poiu",
  "lkjh",
  "mnbv",
  "qaz",
  "wsx",
];

const NON_RESOURCE_WORDS = new Set([
  "hola",
  "prueba",
  "test",
  "nada",
  "ninguno",
  "cosa",
  "cosas",
  "algo",
  "cualquiera",
  "ejemplo",
  "asdf",
  "qwerty",
  "jajaja",
  "jejeje",
  "xddd",
  "nose",
  "no se",
  "recurso",
  "objeto",
  "texto",
]);

function hasKeyboardMash(word: string): boolean {
  const lower = word.toLowerCase();
  if (REPEATED_CHAR_RE.test(lower)) return true;
  if (CONSECUTIVE_CONSONANTS_RE.test(lower)) return true;
  return KEYBOARD_MASH_TOKENS.some((token) => lower.includes(token));
}

function hasReasonableVowels(word: string, allowYAsVowel = false): boolean {
  const letters = word.replace(/[^a-záéíóúüñ]/gi, "");
  if (letters.length === 0) return false;
  const vowelRegex = allowYAsVowel ? /[aeiouyáéíóúü]/gi : /[aeiouáéíóúü]/gi;
  const vowels = (letters.match(vowelRegex) || []).length;
  if (vowels === 0) return false;
  if (letters.length >= 6 && vowels / letters.length < 0.22) return false;
  return true;
}

function isShortUpperAcronym(word: string): boolean {
  return /^[A-ZÁÉÍÓÚÑ0-9+/#-]{2,6}$/.test(word);
}

export function validatePersonName(rawName: string): ValidationResult {
  const clean = rawName.trim().replace(/\s+/g, " ");
  if (!clean) {
    return { valid: false, error: "Escribe tu nombre." };
  }

  if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]+$/.test(clean)) {
    return {
      valid: false,
      error: "El nombre solo debe contener letras y espacios (sin números ni símbolos).",
    };
  }

  const words = clean.split(" ").filter(Boolean);
  if (clean.length < 3 || words.some((w) => w.length < 2)) {
    return { valid: false, error: "Ingresa un nombre real válido." };
  }

  for (const word of words) {
    if (hasKeyboardMash(word) || !hasReasonableVowels(word)) {
      return {
        valid: false,
        error: "Ingresa un nombre real válido (sin letras al azar).",
      };
    }
  }

  return { valid: true };
}

export function validateEmail(rawEmail: string): ValidationResult {
  const clean = rawEmail.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
    return { valid: false, error: "Ingresa un correo electrónico válido." };
  }
  return { valid: true };
}

export function validatePhoneDigits(rawPhone: string): ValidationResult {
  const digits = rawPhone.replace(/\D/g, "");
  if (digits.length !== 10) {
    return { valid: false, error: "El número de WhatsApp debe tener 10 dígitos." };
  }
  if (/^(\d)\1{9}$/.test(digits)) {
    return { valid: false, error: "Ingresa un número de WhatsApp válido de 10 dígitos." };
  }
  return { valid: true };
}

export function validateResourceTitle(rawTitle: string): ValidationResult {
  const clean = rawTitle.trim().replace(/\s+/g, " ");
  if (!clean) {
    return { valid: false, error: "Escribe el título del recurso." };
  }

  const lower = clean.toLowerCase();
  if (NON_RESOURCE_WORDS.has(lower)) {
    return {
      valid: false,
      error:
        "Eso no parece un recurso real. Escribe qué compartes (ej. Taladro, Cochera, Asesoría de Excel).",
    };
  }

  if (clean.length < 4 || !/[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]{3,}/.test(clean)) {
    return {
      valid: false,
      error:
        "Ingresa el nombre de un recurso válido (ej. Taladro percutor, Escalera, Asesoría de Matemáticas).",
    };
  }

  const words = clean.split(" ").filter(Boolean);
  const alphaWords = words.filter((w) => /[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]/.test(w));
  if (alphaWords.length === 0) {
    return {
      valid: false,
      error: "El título debe describir un recurso real.",
    };
  }

  for (const word of alphaWords) {
    if (isShortUpperAcronym(word)) continue;
    const cleanWord = word.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]/g, "");
    if (
      cleanWord.length >= 4 &&
      (hasKeyboardMash(cleanWord) || !hasReasonableVowels(cleanWord, true))
    ) {
      return {
        valid: false,
        error:
          "El título contiene texto no válido. Escribe un recurso real (ej. Multímetro digital, Mesa plegable).",
      };
    }
  }

  if (words.length === 1 && clean.length < 5) {
    return {
      valid: false,
      error: 'Sé un poco más específico con el recurso (ej. "Taladro Bosch" o "Libro de Cálculo").',
    };
  }

  return { valid: true };
}

export function validateResourceDescription(rawDescription: string): ValidationResult {
  const clean = rawDescription.trim().replace(/\s+/g, " ");
  if (clean.length < 5) {
    return { valid: false, error: "La descripción debe tener al menos 5 caracteres." };
  }

  if (REPEATED_CHAR_RE.test(clean)) {
    return {
      valid: false,
      error: "Describe con claridad las condiciones, estado y horarios del recurso.",
    };
  }

  const words = clean.split(" ").filter(Boolean);
  const badWords = words.filter((w) => {
    const alpha = w.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]/g, "");
    return alpha.length >= 5 && (hasKeyboardMash(alpha) || !hasReasonableVowels(alpha));
  });

  if (badWords.length > 0 && badWords.length >= Math.ceil(words.length / 2)) {
    return {
      valid: false,
      error: "La descripción debe detallar condiciones reales del recurso, sin texto al azar.",
    };
  }

  return { valid: true };
}
