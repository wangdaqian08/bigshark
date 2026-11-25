// An Australian phone number in international form, for structured data: "0431 888 288" -> "+61431888288".
// A number already written with +61 keeps its country code.
export function intlPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  return digits.startsWith('0') ? '+61' + digits.slice(1) : '+' + digits
}
