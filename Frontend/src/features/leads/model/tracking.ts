type Gtag = (command: 'event', name: string, params: Record<string, unknown>) => void

declare global {
  interface Window {
    gtag?: Gtag
    dataLayer?: unknown[]
  }
}

/** Sends a Google Ads conversion when the tag is configured in admin settings; otherwise a dataLayer event only. */
function conversion(sendTo: string | null, event: string, extra: Record<string, unknown> = {}): void {
  window.dataLayer?.push({ event, ...extra })
  if (sendTo && window.gtag) window.gtag('event', 'conversion', { send_to: sendTo, ...extra })
}

export function trackCallClick(sendTo: string | null, placement: string): void {
  conversion(sendTo, 'avio_call_click', { placement })
}

export function trackLead(sendTo: string | null, reference: string, need: string): void {
  conversion(sendTo, 'avio_lead_submitted', { transaction_id: reference, need })
}
