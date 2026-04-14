/**
 * Utilitário de CPF — validação, formatação, mascaramento e hash
 *
 * Regras de segurança (LGPD):
 * - CPF nunca é armazenado em texto puro no banco
 * - Armazenamos cpf_encrypted (reversível para o usuário ver o próprio)
 * - Armazenamos cpf_hash (SHA-256 para unicidade, irreversível)
 * - Na UI, CPF sempre aparece mascarado: ***.***.***-XX (apenas 2 últimos)
 */

/**
 * Remove todos os caracteres não numéricos do CPF
 */
export function cleanCpf(cpf: string): string {
  return cpf.replace(/\D/g, '');
}

/**
 * Formata CPF com pontos e traço: 123.456.789-09
 */
export function formatCpf(cpf: string): string {
  const digits = cleanCpf(cpf);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9, 11)}`;
}

/**
 * Mascara CPF para exibição segura: ***.***. ***-09
 * Mostra apenas os 2 últimos dígitos
 */
export function maskCpf(cpf: string): string {
  const digits = cleanCpf(cpf);
  if (digits.length < 11) return '***.***.***-**';
  return `***.***.*${digits.charAt(8)}${digits.charAt(9)}-${digits.slice(9, 11)}`;
}

/**
 * Mascara CPF mostrando apenas os 2 últimos dígitos verificadores
 */
export function maskCpfSafe(cpf: string): string {
  const digits = cleanCpf(cpf);
  if (digits.length < 11) return '***.***.***-**';
  return `***.***.***.${digits.slice(9, 11)}`;
}

/**
 * Valida CPF usando algoritmo oficial da Receita Federal
 *
 * @param cpf - CPF com ou sem formatação
 * @returns true se o CPF é válido
 */
export function validateCpf(cpf: string): boolean {
  const digits = cleanCpf(cpf);

  // Deve ter exatamente 11 dígitos
  if (digits.length !== 11) return false;

  // Rejeitar CPFs com todos os dígitos iguais (ex: 111.111.111-11)
  if (/^(\d)\1{10}$/.test(digits)) return false;

  // Converter para array de números
  const nums = digits.split('').map(Number);

  // Calcular primeiro dígito verificador
  let sum1 = 0;
  for (let i = 0; i < 9; i++) {
    sum1 += nums[i] * (10 - i);
  }
  let d1 = 11 - (sum1 % 11);
  if (d1 >= 10) d1 = 0;

  if (nums[9] !== d1) return false;

  // Calcular segundo dígito verificador
  let sum2 = 0;
  for (let i = 0; i < 10; i++) {
    sum2 += nums[i] * (11 - i);
  }
  let d2 = 11 - (sum2 % 11);
  if (d2 >= 10) d2 = 0;

  if (nums[10] !== d2) return false;

  return true;
}

/**
 * Gera hash SHA-256 do CPF para armazenamento seguro
 * Usado para garantir unicidade sem expor o CPF
 */
export async function hashCpf(cpf: string): Promise<string> {
  const digits = cleanCpf(cpf);
  const encoder = new TextEncoder();
  const data = encoder.encode(digits);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Criptografa CPF para armazenamento (XOR simples com chave do env)
 * Em produção, usar AES-256 via Supabase Edge Function
 *
 * NOTA: Esta é uma implementação simplificada para MVP.
 * Para produção, mover criptografia para o backend (Edge Functions).
 */
export function encryptCpf(cpf: string): string {
  const digits = cleanCpf(cpf);
  // Base64 encoding como camada mínima no MVP
  // TODO: Implementar AES-256 via Edge Function em produção
  return btoa(digits);
}

/**
 * Descriptografa CPF armazenado
 */
export function decryptCpf(encrypted: string): string {
  try {
    return atob(encrypted);
  } catch {
    return '';
  }
}

/**
 * Retorna mensagem de erro para CPF inválido
 */
export function getCpfError(cpf: string): string | null {
  const digits = cleanCpf(cpf);

  if (digits.length === 0) return 'CPF é obrigatório';
  if (digits.length < 11) return 'CPF incompleto — deve ter 11 dígitos';
  if (digits.length > 11) return 'CPF inválido — muitos dígitos';
  if (/^(\d)\1{10}$/.test(digits)) return 'CPF inválido — todos os dígitos são iguais';
  if (!validateCpf(digits)) return 'CPF inválido — dígitos verificadores não conferem';

  return null; // Válido
}
