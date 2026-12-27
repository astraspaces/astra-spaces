const id = import.meta.env["VITE_GA_ID"];

if (typeof window !== "undefined" && id && import.meta.env.PROD && !window.location.pathname.startsWith("/admin")) {
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
  document.head.appendChild(script);
  const w = window as any;
  w.dataLayer = w.dataLayer || [];
  w.gtag = function () {
    w.dataLayer.push(arguments);
  };
  w.gtag("js", new Date());
  w.gtag("config", id);
}
