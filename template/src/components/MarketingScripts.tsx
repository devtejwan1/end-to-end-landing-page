"use client";

import { useEffect, useRef } from "react";
import type { VendorConfig } from "@/lib/marketing/gate";
import { useConsent } from "./ConsentProvider";

export function MarketingScripts({ vendors }: { vendors: VendorConfig }) {
  const { consent, track } = useConsent();
  const pageViewSent = useRef(false);

  useEffect(() => {
    if (!consent.analytics && !consent.marketing) return;
    if (consent.analytics && vendors.gtmContainerId) {
      injectInline(
        "gtm-loader",
        `window.dataLayer=window.dataLayer||[];window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});`,
      );
      injectScript(`https://www.googletagmanager.com/gtm.js?id=${vendors.gtmContainerId}`, "gtm-src");
    } else if (consent.analytics && vendors.ga4MeasurementId) {
      injectScript(`https://www.googletagmanager.com/gtag/js?id=${vendors.ga4MeasurementId}`, "ga4-src");
      injectInline(
        "ga4-init",
        `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${vendors.ga4MeasurementId}',{send_page_view:false});`,
      );
    }
    if (consent.marketing && consent.saleOfData && !consent.gpc && vendors.metaPixelId) {
      injectInline(
        "meta-pixel",
        `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${vendors.metaPixelId}');`,
      );
    }
    if (consent.marketing && consent.saleOfData && !consent.gpc && vendors.tiktokPixelId) {
      injectInline(
        "tiktok-pixel",
        `!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["track","page","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.load=function(e){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{};ttq._i[e]=[];ttq._i[e]._u=i;ttq._t=ttq._t||{};ttq._t[e]=+new Date;ttq._o=ttq._o||{};ttq._o[e]={};var n=d.createElement("script");n.type="text/javascript";n.async=!0;n.src=i+"?sdkid="+e+"&lib="+t;var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(n,a)};ttq.load('${vendors.tiktokPixelId}')}(window,document,'ttq');`,
      );
    }
  }, [consent, vendors]);

  useEffect(() => {
    if (pageViewSent.current) return;
    if (!consent.analytics && !consent.marketing) return;
    pageViewSent.current = true;
    const path = window.location.pathname;
    void track("PageView", `page:${path}`);
  }, [consent.analytics, consent.marketing, track]);

  return null;
}

function injectScript(src: string, id: string) {
  if (document.getElementById(id)) return;
  const script = document.createElement("script");
  script.id = id;
  script.src = src;
  script.async = true;
  document.head.appendChild(script);
}

function injectInline(id: string, code: string) {
  if (document.getElementById(id)) return;
  const script = document.createElement("script");
  script.id = id;
  script.text = code;
  document.head.appendChild(script);
}
