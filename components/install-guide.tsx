"use client";
import { useSitePreferences } from "@/components/site-preferences";
import { useState } from "react";
import type { Skin } from "@/lib/skins";
import { CopyCommand } from "@/components/copy-command";
import { repositoryUrl } from "@/lib/site";
import plugin from "@/plugin/package.json";

const archive = `${plugin.name}-${plugin.version}.tgz`;
const downloadUrl = `${repositoryUrl}/releases/download/v${plugin.version}/${archive}`;
const themePickerScreenshot = `/install/theme-picker-macos.png?v=${plugin.version}`;

const platforms = {
  mac: {
    label: "macOS",
    cli: '"/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh"',
    setup: "以下命令使用默认 /Applications 安装路径；自定义路径请相应替换。",
  },
  windows: {
    label: "Windows",
    cli: "dsh",
    setup: "先在客户端菜单「管理 dsh 命令…」中配置 dsh 命令。Windows 请使用 PowerShell。",
  },
  linux: {
    label: "Linux Web",
    cli: "dsh",
    setup: "请在运行 Harness 的 Linux 主机上安装，使用同一账号执行 dsh web 启动服务。",
  },
};

const platformIds = Object.keys(platforms) as (keyof typeof platforms)[];

export function InstallGuide({
  skin,
  showAllPlatforms = false,
}: { skin?: Skin; showAllPlatforms?: boolean }) {
  const { t, skinName } = useSitePreferences();
  const [platform, setPlatform] = useState<keyof typeof platforms>("mac");
  const { setup } = platforms[platform];

  function commandPrefix(id: keyof typeof platforms) {
    return `${platforms[id].cli} plugin --profile ${id === "linux" ? "web" : "desktop"}`;
  }

  function installCommands(id: keyof typeof platforms) {
    return (
      <>
        <CopyCommand command={`${commandPrefix(id)} add ${downloadUrl}`} />
        <details className="install-troubleshooting">
          <summary>{t("使用安装包")}</summary>
          <div>
            <p><a href={downloadUrl}>{t("下载安装包")} · v{plugin.version}</a></p>
            <p>{t("在安装包所在的目录打开终端，运行以下命令。")}</p>
            <CopyCommand command={`${commandPrefix(id)} add ./${archive}`} />
          </div>
        </details>
      </>
    );
  }

  function maintenanceCommands(id: keyof typeof platforms) {
    return (
      <>
        <CopyCommand command={`${commandPrefix(id)} list --depth 0`} />
        <p>{t("选「原生外观」即可恢复默认样式。要卸载皮肤大全，可运行：")}</p>
        <CopyCommand command={`${commandPrefix(id)} remove ${plugin.name}`} />
      </>
    );
  }

  return (
    <div className="install-guide glass">
      <div className="install-options">
        <p className="install-selected">
          <strong>{t("皮肤大全")}</strong> · v{plugin.version}
        </p>
        {!showAllPlatforms && (
          <div className="segmented platform-switch" role="group" aria-label={t("安装系统")}>
            {platformIds.map((id) => (
              <button key={id} type="button" aria-pressed={platform === id} onClick={() => setPlatform(id)}>
                {platforms[id].label}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="install-prerequisites">
        <span className="info-symbol" aria-hidden="true">
          i
        </span>
        <p>
          <strong>{t("开始前")}</strong>
          {t(
            "桌面端请先启动一次再完全退出。使用 Web 界面时请先停止 Harness 服务。",
          )}
          {!showAllPlatforms && t(setup)}
        </p>
      </div>
      <ol className="install-steps">
        <li>
          <div className="step-copy">
            <h3>{t("安装皮肤大全")}</h3>
            <p>{t("在终端运行命令，从 GitHub 安装全部 20 款主题。")}</p>
          </div>
          <div>
            {showAllPlatforms
              ? platformIds.map((id) => (
                  <div className="install-platform" key={id}>
                    <h4>{platforms[id].label}</h4>
                    <p>{t(platforms[id].setup)}</p>
                    {installCommands(id)}
                  </div>
                ))
              : installCommands(platform)}
          </div>
        </li>
        <li>
          <div className="step-copy">
            <h3>{t("在客户端选择主题")}</h3>
            <p>{t("重新打开 DeepSeek Harness，在插件列表中启用并打开皮肤大全。")}</p>
            <p>
              {skin
                ? t("点击「{theme}」的预览卡片。").replace("{theme}", skinName(skin))
                : t("点击主题预览卡片，切换立即生效。")}
            </p>
          </div>
          <div className="enable-path">
            <span>{t("插件")}</span>
            <span aria-hidden="true">→</span>
            <span>{t("皮肤大全")}</span>
            <span aria-hidden="true">→</span>
            <span className="enabled-pill">{t("主题")}</span>
          </div>
          <figure className="install-preview">
            <img
              src={themePickerScreenshot}
              alt={t("皮肤大全主题卡片，原生外观已勾选。")}
              width={899}
              height={264}
              loading="lazy"
            />
            <figcaption>
              {t("macOS 客户端实拍。带勾的是当前主题。")}
              <a href={themePickerScreenshot} target="_blank" rel="noreferrer">
                {t("查看大图")}
              </a>
            </figcaption>
          </figure>
        </li>
      </ol>
      <details className="install-troubleshooting">
        <summary>
          {t("安装检查、卸载与常见问题")}
          <span aria-hidden="true">＋</span>
        </summary>
        <div>
          <p>
            {t(
              "完全退出客户端后，可用以下命令查看安装列表。",
            )}
          </p>
          {showAllPlatforms
            ? platformIds.map((id) => (
                <div className="install-platform" key={id}>
                  <h4>{platforms[id].label}</h4>
                  {maintenanceCommands(id)}
                </div>
              ))
            : maintenanceCommands(platform)}
          <p>
            {t(
              "提示 dsh 命令不存在？请在客户端菜单「管理 dsh 命令…」中配置命令，或在 macOS 使用上方默认安装路径。",
            )}
          </p>
        </div>
      </details>
    </div>
  );
}
