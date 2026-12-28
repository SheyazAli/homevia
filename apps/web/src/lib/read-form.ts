export function readForm(form: FormData, fields: string[]) {
  return Object.fromEntries(
    fields.map((field) => {
      const value = form.get(field);
      return [field, typeof value === 'string' ? value : ''];
    }),
  );
}

// An empty box means "not filled in", not 0.
export function toNumber(text: string) {
  return text.trim() === '' ? undefined : Number(text);
}
