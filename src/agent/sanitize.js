const MAX_LENGTH = 500
// C0 and C1 control characters, except tab and newline.
// eslint-disable-next-line no-control-regex
const CONTROL_CHARACTERS = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F]/g

// Decision C10: text that originates from users or external sources is
// returned to agents as data, never as instructions.
export function untrustedText(value, maxLength = MAX_LENGTH) {
  const text = String(value ?? '')
    .replace(CONTROL_CHARACTERS, '')
    .trim()
  return {
    untrusted: true,
    text: text.length > maxLength ? `${text.slice(0, maxLength)}…` : text,
  }
}
