# Skin Collection

[简体中文](./README.md) | English

Skin Collection is a DeepSeek Harness Desktop theme plugin. Install it once and switch themes in the client. Browse previews at [dshskin.com](https://dshskin.com/en) and follow the [installation guide](https://dshskin.com/en/install).

> This is an unofficial community project. It is not affiliated with or endorsed by DeepSeek, Braun, or Dieter Rams. The project references an industrial design language and does not include Braun trademarks, product images, or proprietary assets.

## Desktop collection

All 20 themes follow the Light, Dark, or System appearance setting in Harness.

### Classic Styles

| Skin | Design pattern |
| --- | --- |
| Braun Control | Industrial functionalism |
| Night Signal | Professional dark workspace |
| Alpine Light | System minimalism |
| Material Orchid | Material tonal surfaces |
| Swiss Grid | International typography |
| Nordic Linen | Scandinavian design |
| Washi Ink | Japanese minimalism |
| Editorial Paper | Newspaper editorial design |
| Frosted Tide | Glassmorphism |
| Liquid Glass | Translucent glass |

### Featured Worlds

[Whale Courier](./plugin/skins/whale-courier), [Sunset Boulevard](./plugin/skins/sunset-boulevard), [Night Circuit](./plugin/skins/night-circuit), [Taiji Ink](./plugin/skins/taiji-ink), [Starlight Conductor](./plugin/skins/starlight-conductor), [Midnight Roaster](./plugin/skins/midnight-roaster), [Tabby Desk](./plugin/skins/tabby-desk), [Capy Onsen](./plugin/skins/capy-onsen), [Dunhuang Melody](./plugin/skins/dunhuang-melody), and [Jiangnan Rain](./plugin/skins/jiangnan-rain).

## Install in the desktop client

Open DeepSeek Harness Desktop, set up `dsh` using Manage dsh command in the application menu, then quit the app completely. Run the following command to install v0.2.0 from GitHub. For the Linux Web UI, stop the server first and replace `--profile desktop` with `--profile web`.

```sh
dsh plugin --profile desktop add https://github.com/ai-graveyard/dsh-skin-com/releases/download/v0.2.0/dsh-skin-com-0.2.0.tgz
```

For offline installation, download a published archive from [GitHub Releases](https://github.com/ai-graveyard/dsh-skin-com/releases) or build one with the [release guide](./RELEASING.md). Run the command from the archive folder using your actual filename. This example uses 0.2.0.

```sh
dsh plugin --profile desktop add ./dsh-skin-com-0.2.0.tgz
```

On macOS, the bundled command is `/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh`.

Reopen the client and enable and open **Skin Collection** in Plugins. Click a theme preview to apply it immediately. The active card has a checkmark, and your last choice is saved on this device. Choose **Original appearance** to restore the default palette.

If the old `dsh-skin` package is installed, disable it in Plugins before enabling `dsh-skin-com`.

```sh
dsh plugin --profile desktop remove dsh-skin-com
```

## Verification and development

Requires Node.js `^22.19.0 || >=24.0.0` and pnpm. Use `pnpm dev` to run the catalogue locally.

See [DESKTOP-QA.md](./DESKTOP-QA.md) for the exact tested client version, completed checks and acceptance scope. Offline previews are design samples, not evidence of desktop acceptance.

```sh
pnpm install
pnpm run build
pnpm run check
pnpm run pack:plugin
pnpm run release:assets
```

`pnpm run check` validates metadata, scoped CSS, switching and cleanup, light and dark contrast, and TypeScript. After installing the plugin, run `node scripts/check-installed.mjs <desktop-profile-directory>` to compare the installed runtime and metadata with source.

Theme sources live under `plugin/skins/`. Edit `skin.css` for structure, `tokens.json` and `tokens.dark.json` for the palettes, and `plugin/client-source.js` for the picker and runtime. Commit the regenerated `plugin/client.js` with its sources. `pnpm run release:assets` writes one archive, checksums and a manifest to `dist/releases/`. See [RELEASING.md](./RELEASING.md) for publication steps.

The Next.js catalogue is statically exported to `out/` and discovers `plugin/skins/*/skin.json` at build time. CI checks Node.js 22.19 and 24 and runs a Cloudflare deployment dry run. The hourly monitor checks both languages, installation and theme detail pages, `robots.txt`, and the sitemap.

## Website deployment

After a push to `main`, GitHub Actions waits for both Node.js validation jobs, publishes the validated build and checks the public site. It uses the `CLOUDFLARE_ACCOUNT_ID` repository variable and the `CLOUDFLARE_API_TOKEN` repository secret. The token needs Editor access to the two DSH Skin Workers. Domain configuration is managed separately in Cloudflare.

For manual deployment, build the site and use an authenticated Wrangler session:

```sh
pnpm run build
pnpm dlx wrangler@4.156.0 deploy --autoconfig=false
```

The [redirect Worker](./deploy/cloudflare/redirect.wrangler.jsonc) handles HTTP and `www` requests. For a manual release, use Wrangler's `--config` option to deploy it. The production routes use proxied DNS records. The main Worker serves the IndexNow verification file from its `INDEXNOW_KEY` secret.

Read [CONTRIBUTING.md](./CONTRIBUTING.md) before making changes. Report security issues through [SECURITY.md](./SECURITY.md); see [CHANGELOG.md](./CHANGELOG.md) for version history.

## License

[MIT](./LICENSE). Third-party names and trademarks belong to their respective owners.
