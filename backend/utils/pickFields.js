// Copies only the allowed fields from the request body.
// Empty strings become null so optional dates and links can be cleared.
const pickFields = (source, allowed) => {
  const output = {};
  for (const key of allowed) {
    if (source[key] !== undefined) {
      output[key] = source[key] === '' ? null : source[key];
    }
  }
  return output;
};

module.exports = pickFields;
