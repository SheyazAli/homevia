// One way of writing each email and phone number, so the same one always matches.

export function cleanEmail(email: string) {
  return email.trim().toLowerCase();
}

export function cleanPhone(phone: string) {
  return phone.replace(/[\s()-]/g, '');
}
