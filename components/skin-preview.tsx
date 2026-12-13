"use client";
import { useEffect, useRef, useState } from "react";
import { useSitePreferences } from "@/components/site-preferences";
import type { Skin } from "@/lib/skins";
import { defaultPreviewPalette } from "@/lib/skin-display";
import courierSidebar from "@/plugin/skins/whale-courier/courier-sidebar.webp";
import "@/plugin/motion.css";
type SkinPreviewProps = {
  skin: Skin;
  placement?: "showcase" | "gallery" | "detail";
};

const previewSizes = {
  showcase: "(max-width: 560px) calc(100vw - 54px), (max-width: 800px) calc(100vw - 82px), (max-width: 1100px) calc(56vw - 70px), (max-width: 1360px) calc(56vw - 102px), 658px",
  gallery: "(max-width: 560px) calc(100vw - 96px), (max-width: 800px) calc(50vw - 90px), (max-width: 1100px) calc(50vw - 105px), (max-width: 1360px) calc(33.33vw - 109px), 345px",
  detail: "(max-width: 560px) calc(100vw - 52px), (max-width: 1100px) calc(100vw - 98px), (max-width: 1360px) calc(100vw - 130px), 1230px",
};

function SkinMotion({ skin, placement, captured }: SkinPreviewProps & { captured: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const lazy = placement === "gallery";
  const [visible, setVisible] = useState(!lazy);
  useEffect(() => {
    if (!lazy || !ref.current || !window.IntersectionObserver) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [lazy]);

  const directory = `/skin-assets/${skin.slug}`;
  // Keep the original capture beneath the effects unless the figure itself moves.
  const redraw = skin.artwork && (!captured || skin.slug === "whale-courier" || skin.slug === "dunhuang-melody");
  return (
    <span
      ref={ref}
      className="skin-motion"
      data-scene={skin.slug}
      data-kind={skin.artwork ? "illustration" : "ornament"}
      data-redraw={redraw || undefined}
      data-offscreen={!visible || undefined}
      aria-hidden="true"
      style={{
        "--skin-motion": `url("${directory}/motion.svg")`,
        "--skin-artwork": redraw ? `url("${directory}/${skin.artwork}")` : undefined,
      } as React.CSSProperties}
    />
  );
}

export function SkinPreview({ skin, placement = "detail" }: SkinPreviewProps) {
  const { t, locale, skinName } = useSitePreferences();
  const { colors, preview } = defaultPreviewPalette(skin);
  const screenshot = skin.desktopPreviews?.[locale];
  const compact = placement === "gallery";
  if (screenshot) {
    return (
      <div className="skin-preview-frame" style={{ backgroundColor: colors[0] }} data-nosnippet>
        <img
          key={screenshot.src}
          className="skin-preview-screenshot"
          src={screenshot.src}
          srcSet={screenshot.srcSet}
          sizes={previewSizes[placement]}
          alt={`${skinName(skin)} · ${t("macOS 客户端截图")}`}
          width={1280}
          height={800}
          loading={compact ? "lazy" : "eager"}
          decoding={compact ? "async" : undefined}
          fetchPriority={placement === "showcase" ? "high" : compact ? "low" : undefined}
        />
        {skin.motion && <SkinMotion skin={skin} placement={placement} captured />}
      </div>
    );
  }

  return (
    <div className="skin-preview-frame" data-nosnippet>
      <div
        className={`skin-preview skin-preview-${skin.slug}${compact ? " skin-preview-compact" : ""}`}
        style={
          {
            "--preview-bg": colors[0],
            "--preview-ink": colors[1],
            "--preview-accent": colors[2],
            "--preview-surface": preview.surface,
            "--preview-layer": preview.layer,
            "--preview-line": preview.line,
            "--preview-muted": preview.muted,
            "--preview-radius": `${skin.preview.radius ?? 3}px`,
            "--preview-card-radius": `${skin.preview.cardRadius ?? 4}px`,
            "--preview-on-accent": preview.onAccent ?? "#FFFFFF",
          } as React.CSSProperties
        }
        role="img"
        aria-label={`${skin.name} ${t("界面设计示意")}`}
      >
        <div className="preview-rail">
          <div className="preview-brand">
            <span>DSH</span>
            <b>HARNESS</b>
          </div>
          <div className="preview-new">{t("+ 新建会话")}</div>
          <p>{t("最近会话")}</p>
          <div className="preview-session preview-session-active">
            <span>{t("设计一个好用的界面")}</span>
            <small>09:42</small>
          </div>
          <div className="preview-session">
            <span>{t("整理今天的灵感")}</span>
            <small>YEST.</small>
          </div>
          {skin.slug === "whale-courier" && (
            <img className="preview-courier-sidebar" src={courierSidebar.src} alt="" />
          )}
          <div className="preview-settings">
            <span>⌁</span>
            {t("设置")}
          </div>
        </div>

        <div className="preview-main">
          <div className="preview-topbar">
            <div>
              <strong>dsh-skin</strong>
              <small>/ workspace</small>
            </div>
            <div className="preview-model">
              <i /> DEEPSEEK
            </div>
          </div>
          {skin.motion ? (
            <div className="preview-content preview-welcome">
              <SkinMotion skin={skin} placement={placement} captured={false} />
              <h3>{t("探索未至之境")}</h3>
            </div>
          ) : (
            <div className="preview-content">
              <div className="preview-heading">
                <span>{String(skin.order).padStart(2, "0")}</span>
                <div>
                  <p>MAKE SOMETHING GOOD</p>
                  <h3>{t("让好想法，慢慢发生。")}</h3>
                </div>
              </div>
              <div className="preview-message">
                <b>YOU</b>
                <p>{t("帮我把这个想法，变成一个简洁好用的界面。")}</p>
              </div>
              <div className="preview-message">
                <b>DSH</b>
                <div className="preview-lines">
                  <i />
                  <i />
                  <i />
                </div>
              </div>
            </div>
          )}
          <div className="preview-composer">
            <span>{t("从一个新想法开始…")}</span>
            <span className="preview-send" aria-hidden="true">
              ↑
            </span>
          </div>
        </div>

        <div className="preview-active">{skin.preview.label}</div>
      </div>
    </div>
  );
}
