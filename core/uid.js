let counter = 0;

export function uid(prefix = 'id') {
  counter++;
  const ts = Date.now().toString(36);
  const rnd = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${ts}${rnd}${counter}`;
}
