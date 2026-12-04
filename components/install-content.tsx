"use client";

import { InstallGuide } from "@/components/install-guide";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { useSitePreferences } from "@/components/site-preferences";
import { installDescription, installTitle } from "@/lib/translations";
import { localizedPath, repositoryUrl } from "@/lib/site";

export function InstallContent() {
  const { locale, t } = useSitePreferences();

  return (
    <div className="shell">
      <SiteHeader pathname="/install" />
      <main id="main-content">
        <a className="back-link" href={localizedPath("/", locale) + "#collection"}>
          {t("← 浏览全部皮肤")}
        </a>
        <article aria-labelledby="install-page-title">
          <header className="install-page-heading">
            <h1 id="install-page-title">{t(installTitle)}</h1>
            <p>{t(installDescription)}</p>
          </header>
          <section className="page-section install-section" aria-labelledby="install-steps-title">
            <div className="section-heading">
              <h2 id="install-steps-title">{t("安装步骤")}</h2>
            </div>
            <InstallGuide showAllPlatforms />
            <p className="section-note">
              {t("皮肤大全 v0.1.0 已在 macOS 的 DeepSeek Harness Desktop 0.2.2-rc.5 上验证安装与主题切换。Windows 和 Linux 的实机结果尚未记录。")}{" "}
              <a className="text-link" href={`${repositoryUrl}/blob/main/DESKTOP-QA.md`}>{t("验收记录")}</a>
            </p>
          </section>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
