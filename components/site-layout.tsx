import "@/app/globals.css";
import { SitePreferences, SkipLink } from "@/components/site-preferences";
import { languageTags, type Locale } from "@/lib/site";

export function SiteLayout({
  children,
  locale,
}: Readonly<{ children: React.ReactNode; locale: Locale }>) {
  return (
    <html
      lang={languageTags[locale]}
      data-locale={locale}
      data-theme="dark"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("dsh-theme");document.documentElement.dataset.theme=t==="light"||t==="dark"?t:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}catch{document.documentElement.dataset.theme=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}`,
          }}
        />
      </head>
      <body>
        <SitePreferences locale={locale}>
          <SkipLink />
          <div className="ambient" aria-hidden="true">
            <i className="orb orb-blue" />
            <i className="orb orb-purple" />
            <i className="orb orb-amber" />
          </div>
          {children}
        </SitePreferences>
      </body>
    </html>
  );
}
