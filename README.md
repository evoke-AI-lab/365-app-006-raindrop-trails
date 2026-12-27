# 004　香港地形實驗室 / Hong Kong Terrain Lab

**2027-01-04　07:00　香港時間 / Hong Kong time**　·　[教師備課 / Teach](http://localhost:3651/?prepare=20#R01) · [學生預覽 / Student](http://localhost:3651/?ddstep=2#R01)

「004」是公開日序。網址、儲存庫及舊作品沿用原有識別碼。調整日期時，只改 [日序資料](lesson/release.json)，並更新檢查和說明。正式時間由入口網站管理。

Day 004 is the public number. Keep the registered URL, repository and file identity stable. Edit the [release data](lesson/release.json), documentation and test together when rescheduling. Only the portal controls when the app opens.

在香港立體地圖選擇兩點，繪畫剖面、判斷視線，再追蹤雨滴，沿分水嶺圈出集水區。

Explore Hong Kong in 3D, sketch an elevation profile, test sightlines, trace raindrops and map catchments.

開啟 #R01 探索地形與視線，#rain 追蹤水流，#M018 預測兩滴雨會否相遇。兩項活動共用地形，各自保留作答。舊版 002 學習卡請在原活動開啟。舊版 006 學習卡請在「雨水與集水區」開啟。

Use #R01 for sightlines, #rain for water flow or #M018 for the rain challenge. Open former 002 response cards in their original activity and former 006 cards in the water activity.

用 #Q01 開始七站挑戰，或用 #tasks 選擇[八項地形任務](notices/week-one/TERRAIN.md)。[原 002 專案](https://github.com/evoke-AI-lab/365-app-002-ridge-sightlines)保留早期視線活動的版本記錄。

Open #Q01 for the seven-stop challenge or #tasks for the [eight terrain investigations](notices/week-one/TERRAIN.md). The [former 002 repository](https://github.com/evoke-AI-lab/365-app-002-ridge-sightlines) preserves the history of the sightline activity.

使用 `pnpm test:terrain` 核對資料及地形模型。執行 `pnpm offline` 便可製作由任務選單開始的單檔版 `dist/香港地形實驗室.html`。

Run `pnpm test:terrain` to check the data and terrain models. Run `pnpm offline` to build the self-contained task menu at `dist/香港地形實驗室.html`.

## 使用方法

使用 Node.js 24 及 pnpm 10.33.0。獨立模式毋須登入，課堂操作在瀏覽器內完成。離開前請另存所需作品。請先以合成資料試用。

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm build
pnpm start
```

本機試用 <http://localhost:3651/#R01>。開發時可使用 `pnpm dev`。修改 `lesson/` 後執行 `pnpm lesson` 並重新載入。`public/work` 是建置結果。

## 365 入口

建置和執行時設定同一個 `PORTAL_URL`。入口路徑是 `/raindrop-trails`，健康檢查是 `/raindrop-trails/api/health`。每次請求由入口簽發身分憑證。請勿把憑證、密鑰或學生資料放入前端。

```sh
PORTAL_URL=https://example.invalid pnpm build
PORTAL_URL=https://example.invalid pnpm start
```

本專案的 [GitHub 原始碼](https://github.com/evoke-AI-lab/365-app-006-raindrop-trails) 與 `365.json` 的 `repoUrl` 相同。私人儲存庫只供獲授權成員使用。正式上架前須另行核對公開存取、素材授權、試教結果及入口設定。登記後保留原有 slug。詳見 [原始範本說明](TEMPLATE.md)。

## Development

Use Node.js 24 and pnpm 10.33.0. The first command block builds a standalone app with no login. Open the localhost link above. The second builds a portal app. Replace the example host at both build and run time. The portal signs each request. Identity credentials never belong in the browser. Health checks are on the app path followed by `/api/health`.

The language of the portal navigation follows the signed-in user or browser. The classroom activities use written Traditional Chinese and retain their original language examples. Use synthetic data for testing. Save work explicitly before closing the tab.

The learning activities are source modules, mounted directly on this Next.js page. Edit the entries below, run `pnpm lesson` and reload during development. Do not edit `public/work`. Keep the registered slug fixed. Check public access to `repoUrl` before portal registration. Clear media separately before redistribution.

- `main` → `lesson/room/main-boot.mjs` → `lesson/week-one/entry.js`

## Source

[https://github.com/evoke-AI-lab/365-app-template](https://github.com/evoke-AI-lab/365-app-template/tree/1ac2d7291f291a170032b360b342a7d3626c49c7) · 1ac2d7291f291a170032b360b342a7d3626c49c7

MIT 適用於程式碼。第三方程式、標誌、示例錄音、圖像和教材各有授權範圍。 / Code is MIT. Separate rights apply to third-party code, logos, sample recordings, artwork and classroom materials.

## 在課堂試用

<img src="lesson/resources/app-icon.svg" width="48" height="48" alt="">  [課堂畫面 / Activity preview](catalogue/preview.webp)

1. 在「地形與視線」繪畫剖面，再切換至「雨水與集水區」追蹤雨滴。開啟「教學」，選擇時間及提問，投影一條問題。結束投影後檢查剛才的操作是否保留。
2. 「派題」只分享預設的活動和步驟。在同一裝置試用時可以列印任務紙。連結沿用入口的登入要求。
3. 請學生在「回答」中下載這一題的功課 PDF，確認已找到檔案，再經學校指定渠道交回原檔。在「教學」→「看功課」可開啟同款活動的功課，最多 50 份。
4. 下次續做請在「檔案」另行儲存進度。取消下載後提示會保留，找到最新作品檔才確認。派題不會傳送個人作品或令學生頁自動翻頁。

教師桌和活動共用分頁，沒有獨立權限。只分享題目視窗。使用同頁投影時，先停止分享螢幕再返回回應。完成後清除回應、關閉分頁，並按校方指引處理已下載的檔案。

「一滴雨中的分水嶺」是本作圖示。`lesson/mark.svg` 用於分頁，`catalogue/icon.png` 供目錄裁切。合併並公開後才可測試 `365.json` 的圖片網址。已登記作品須在入口另行核對圖示設定。修改提問請編輯 `lib/i18n.ts`，學科按鈕對應見 `lesson/room/routes.mjs`。

## Classroom check

1. Sketch a profile in the sightlines activity, then switch to water and trace the two drops. Open Teach, pick a duration and project a prompt. Return to the activity and check that the last change is still there.
2. Assign shares the preset and the step only. Print a task sheet for a local trial. Portal links keep the existing sign-in requirements.
3. Download the response PDF, check Downloads and return the original through the school’s normal channel. Teach → Review accepts up to 50 responses from this activity.
4. Save your editable work separately in Files. Confirm only after finding the latest file. Assigning a step never sends the project or moves a student’s page as the board advances.

The desk shares this tab with the learner and has no role gate. Share only the question window. Stop screen sharing before returning to responses. Clear responses, close the tab and handle downloaded files according to the school's policy.

The compact tab icon is `lesson/mark.svg`. The directory crops `catalogue/icon.png`. Check the image URLs in `365.json` after the reviewed branch is merged and public. For existing listings, verify the portal's own image fields too. Edit prompts in `lib/i18n.ts` and subject bindings in `lesson/room/routes.mjs`. The language control applies to the shared tools and supported lesson screens.
