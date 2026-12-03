/**
 * Normalizes a Philippine mobile number to E.164 (+639XXXXXXXXX), which Supabase phone auth
 * expects. Accepts 09XXXXXXXXX, 9XXXXXXXXX, 639XXXXXXXXX and +639XXXXXXXXX (spaces/dashes ok).
 * Returns null when the input is not a PH mobile number.
 */
export function normalizePhMobile(input: string): string | null {
  const digits = input.replace(/[^\d+]/g, '');
  const match = /^(?:\+?63|0)?(9\d{9})$/.exec(digits);
  return match ? `+63${match[1]}` : null;
}
