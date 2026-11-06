type ClickDetails = { label: string; destination?: string; plan?: string }
// Local integration point. No tracking provider, ID or credential is assumed.
export function trackClick(details: ClickDetails) {
  window.dispatchEvent(new CustomEvent('hv:conversion', { detail: { event: 'cta_click', ...details } }))
}
