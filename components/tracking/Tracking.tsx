import Script from "next/script";
import { idPatterns } from "@/lib/integration-config";
import { PixelPageView } from "./PixelPageView";

// IDs are checked in the admin before they are saved, so they are safe to place in the script text.
export function Tracking({ gtmId, ga4Id, metaPixelId, clarityId = "", marketingConsent = false }: { gtmId: string; ga4Id: string; metaPixelId: string; clarityId?: string; marketingConsent?: boolean }) {
  gtmId = idPatterns.gtm.test(gtmId) ? gtmId : ""; ga4Id = idPatterns.ga4.test(ga4Id) ? ga4Id : ""; metaPixelId = idPatterns.meta.test(metaPixelId) ? metaPixelId : ""; clarityId = idPatterns.clarity.test(clarityId) ? clarityId : "";
  return (
    <>
      {gtmId && (
        <>
          <Script
            id="gtm"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`,
            }}
          />
        </>
      )}

      {ga4Id && !gtmId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`} strategy="afterInteractive" />
          <Script
            id="ga4"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('consent','default',{analytics_storage:'granted',ad_storage:'${marketingConsent ? "granted" : "denied"}',ad_user_data:'${marketingConsent ? "granted" : "denied"}',ad_personalization:'${marketingConsent ? "granted" : "denied"}'});gtag('js',new Date());gtag('config','${ga4Id}');`,
            }}
          />
        </>
      )}

      {clarityId && <Script id="clarity" strategy="afterInteractive">{`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarityId}");window.clarity("consentv2",{analytics_Storage:"granted",ad_Storage:"${marketingConsent ? "granted" : "denied"}"});`}</Script>}
      {metaPixelId && (
        <>
          <Script
            id="meta-pixel"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixelId}');fbq('track','PageView');`,
            }}
          />
          <PixelPageView />
        </>
      )}
    </>
  );
}
