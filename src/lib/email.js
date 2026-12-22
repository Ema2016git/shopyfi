/**
 * Emails of the store, sent with the EmailJS account the owner set up in
 * Marketing. Every email counts inside that account's monthly limit.
 */

function keys() {
  try {
    const k = JSON.parse(localStorage.getItem('shopyfi_emailjs') || '{}')
    return k.publicKey && k.serviceId && k.templateId ? k : null
  } catch {
    return null
  }
}

export const emailReady = () => !!keys()

/** Returns true when EmailJS accepted the email. */
export async function sendStoreEmail({ to, name, subject, message }) {
  const k = keys()
  if (!k || !to) return false
  try {
    const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: k.serviceId,
        template_id: k.templateId,
        user_id: k.publicKey,
        template_params: { to_email: to, to_name: name || '', subject, message },
      }),
    })
    return res.ok
  } catch {
    return false
  }
}

/** Units at or under which a product counts as "low stock" (owner's setting, 3 by default). */
export function lowStockLimit(notifications) {
  const n = Number(notifications?.lowStockAt)
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 3
}
