function buildAlphaPrefix(name) {
  const words = name.trim().split(/\s+/);

  if (words.length > 1) {
    const initials = words
      .map((w) => w.replace(/[^A-Za-z]/g, '')[0])
      .filter(Boolean)
      .join('')
      .toUpperCase()
      .slice(0, 3);

    return _padAlpha(initials);
  }

  const letters = name.replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 3);
  return _padAlpha(letters);
}

// pad with A, B, C... until 3 chars
function _padAlpha(str) {
  let result = str;
  let charCode = 65;
  while (result.length < 3) {
    result += String.fromCharCode(charCode++);
  }
  return result;
}

async function generateClientCode(name, pool) {
  const prefix = buildAlphaPrefix(name);
  let counter = 1;

  while (counter <= 999) {
    const numeric = String(counter).padStart(3, '0');
    const code = prefix + numeric;

    const { rows } = await pool.query(
      'SELECT 1 FROM clients WHERE client_code = $1',
      [code]
    );

    if (rows.length === 0) return code;
    counter++;
  }

  throw new Error(`Could not generate a unique code for prefix "${prefix}"`);
}
  
  export { buildAlphaPrefix, generateClientCode };