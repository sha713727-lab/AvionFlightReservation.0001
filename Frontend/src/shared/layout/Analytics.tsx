/**
 * Google Ads tag, rendered only when a valid ID is saved in admin settings. Plain async scripts from the server:
 * they never block rendering, and with no ID configured nothing at all is shipped (next/script would add ~2.5 KiB
 * of client code to every page even when unused).
 */
export function Analytics({ googleAdsId }: { googleAdsId: string | null }) {
  if (!googleAdsId || !/^AW-\d{6,12}$/.test(googleAdsId)) return null
  const init = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${googleAdsId}');`
  return (
    <>
      <script async src={`https://www.googletagmanager.com/gtag/js?id=${googleAdsId}`} />
      <script dangerouslySetInnerHTML={{ __html: init }} />
    </>
  )
}
