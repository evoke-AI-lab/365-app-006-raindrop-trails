# 一滴雨流向哪裏？　資料、推算及限制

## 出處與權屬

原始高程及地名資料源自香港特別行政區政府地政總署，水塘範圍及名稱源自香港特別行政區政府水務署，經「資料一線通」DATA.GOV.HK 及空間數據共享平台提供。原始資料知識產權屬政府及有關機構。請在服務、地圖、複製本、下載檔或列印本保留此項出處及權屬，並遵守[資料一線通使用條款](https://data.gov.hk/tc/terms-and-conditions)及來源所列條件。DD365 為獨立教學衍生作品。教學例子、推算水路、集水範圍與動畫由本專案產生，政府機構沒有認證這些結果。

| 資料 | 應用內用途 | 留意 |
| --- | --- | --- |
| 地政總署[高程格網主要特徵](https://www.landsd.gov.hk/tc/spatial-data/open-data/kf_dtm.html)及[原始檔](https://www.landsd.gov.hk/landsd_psi_data/SMO/data/Whole_HK_DTM_5m.zip) | 立體地形、等高線、八方向水路、坡度 | 2014 年 1、2 月及 2015 年 1 月航攝，2015 年 12 月版 DOP5000 衍生。2017 年出版，2019 年 3 月更新。原始資料的精度說明不能直接套用於本作品或其結果。 |
| 地政總署[地名資料庫](https://data.gov.hk/en-data/dataset/hk-landsd-openmap-landsd-geographic-name/resource/80fb7aa4-a7b9-4e10-8292-87ca1a224198)及[地名 WFS](https://portal.csdi.gov.hk/server/services/common/landsd_rcd_1648571595120_89752/MapServer/WFSServer?service=WFS&version=2.0.0&request=GetCapabilities) | 2,706 個地名點，含 315 個山峰分類，支援中文、英文及別名搜尋 | 以 GEO_NAME_ID 關聯名稱，優先使用官方名稱。座標取至整米。參考點未必在山頂、入口或海岸。 |
| 水務署[水塘](https://portal.csdi.gov.hk/csdi-webpage/dataset/wsd_rcd_1629267205232_96199)及[水塘 WFS](https://portal.csdi.gov.hk/server/services/common/wsd_rcd_1629267205232_96199/MapServer/WFSServer?service=WFS&version=2.0.0&request=GetCapabilities) | 17 個水塘的名稱、編號及範圍。水面作為追蹤終止條件 | 取格心落於多邊形內的格，按奇偶交點處理洞及島。圖層與地形不同期，岸線或有差異。水面示意高度採用落在多邊形內高程的中位數，不能當作水位。 |

資料於 2026 年 12 月 19 至 20 日香港時間分批取用。地形、地名檔案及其讀取方式沿用 DD365《山脊另一面》交付的資料處理流程。這份程式獨立包含全部所需素材，無須安裝前作。

## 怎樣從一格推算集水區

1. **坐標與格距**。原始 12,751 欄 × 9,601 行，左上格心東距 800000、北距 848000，香港 1980 方格網 EPSG:2326。東距向右增加，北距向上增加，高程按香港主水平基準，以米計。每隔三欄、三行保留一點，得 4,251 × 3,201 共 13,607,451 點。每格代表 15 × 15 平方米。連續地形著色用雙線性內插。水路只走原來取樣格心。
2. **終點**。先標水塘，再從圖框外緣以四鄰域連通找出相連的零高程面。內陸另有部分被橋樑、人工結構或地形截斷的零值面，八鄰域相連達 100 格的獨立零值面另標示為資料邊緣。保守標示北部資料缺口，用灰色區別。這些做法只定義模型終點。海岸、河口、潮位及行政界線均未經測繪核準。單一低點、負高程或小塊零值不能直接判為海。
3. **窪地與平地**。用 [Priority-Flood](https://www.sciencedirect.com/science/article/pii/S0098300413001337) 類型的整數優先佇列。由接壤陸地的終點格按高度展開，以最低可排出的溢流水平填窪。水塘終點格用原格高程和水面示意高度兩者較高值，減少在圖層錯位處造成人工崖壁。等高按入列次序處理。更新陸地格流向時，如沒有更低鄰格，保留首次到達該格的上一步作為排出方向。這讓每條路徑有終點，亦會把實際可蓄水的窪地簡化。
4. **八方向選擇**。按 [D8 最大下降斜度原理](https://doc.arcgis.com/en/arcgis-online/analyze/how-flow-direction-works.htm) 比較處理後高度差除以水平距離。直行 15 米，對角約 21.21 米。相同正斜度按東、東南、南、西南、西、西北、北、東北順序選第一格。每格只流往一格。原始高程剖面可能局部上升，圖上以虛線標示由平地定向或經填窪的步驟。九格比較會說明何時不能單憑未經處理的數值判斷。
5. **何謂匯合**。只要兩條線經過同一個陸地格就計相遇，包括其中一個起點或最後一格。抵達同一個水塘或同一個零值面本身不計匯合。相距取平面直線。水路長度累加陸地格心距離，最後一格至水面不計。加「近」的地名取 1,500 米內最近的灣、港、海峽、海角或水道參考點，並非河口名稱。
6. **反查上游**。從一個終點沿反方向走遍所有指向它的格。深度優先次序令每個上游子樹佔一段連續位置。觀察點 P 的範圍包括 P 及所有會流過 P 的陸地格。圖上幼線只選部分較多格匯入的步驟作示意。全塘圖合併直接去到同一水塘的全部支樹，剔除水面，途中遇到其他水塘即停止。這個面積沒有包括跨流域引水、法定集水區或供水網絡。
7. **水塘兩個起點**。第一條採用上游格數最多的入水位，再按上游格數、兩個入水位相距、起點與入水位距離，從另外最多 41 個入水位選一條有對照價值的水路。由每個入水位沿匯集格數較多的分支往上找源頭。這是一對教學樣本，並非實測主河道或水源。
8. **圈圖**。把畫線首尾連接，用逐行奇偶交點判定哪些陸地格心在圈內。圈選正確的部分為交集，漏圈為模型範圍扣除交集，多圈為圈內陸地扣除交集。覆蓋率以模型格數為分母，圈內正確比例以所圈陸地格數為分母。出界和水面不計。漏圈、多圈例子會由圈內外分歧格重新追蹤雨滴。評分旨在協助讀圖，不作正式評核。
9. **影像**。立體圖為正交投影，高度按圖角所示倍率放大，水路會穿透前方的坡面繪出，方便追蹤。水滴動畫只示方向。量水平距離請用向北的等高線圖。縮放時，畫面按顯示比例選取等高距。大範圍地形光影可簡化，流向計算仍用 15 米格網。

本版有 4,919,402 個可落點陸地格，其中 827,444 格使用等高定向，199,644 格受填窪處理，兩者可以重疊。325,965 個陸地格在本模型先到達 17 個水塘中的一個。這些是本模型的格數，並非香港官方統計。程式沒有模擬雨量、流速、滲透、侵蝕、植被、地下水、明渠、地下渠、隧道、樓宇、攔截或放水安排。尤其不宜在平坦市區把一條線當成真實排水路線。只供課堂探究，不可用於導航、實地安全、排水設計或水浸風險判斷。

## 香港課程對照與教學參考

- **香港教育局課程對照**：《地理課程及評估指引（中四至中六）》（河流作用、流域與集水區）；《科學（小一至小六）課程框架》（EDBC 13/2025）範疇三「地球的特徵和資源（EA）」；香港水資源與水塘地理探究。
- **演算法與教學文獻**：Barnes, Lehman & Mulla (2014), *Computers & Geosciences*（Priority-Flood 窪地填平與 D8 流向計算）；Schwartz & Bransford (1998) 對照案例探究（以相鄰兩滴雨的分流觀察分水嶺界線）。

## 重建離線資料

一般建置已附有處理後檔案。要更新原始資料，請在副本執行以下命令，保留原版以核對新舊題號。先以 `npm ci` 安裝鎖定依賴。上游若改變格距、圖層名、資料結構或格數，須同步檢查工具、測試、教學題及題號對應。

```sh
mkdir -p .work/lands
curl -fL 'https://www.landsd.gov.hk/landsd_psi_data/SMO/data/Whole_HK_DTM_5m.zip' -o .work/lands/terrain.zip
unzip -p .work/lands/terrain.zip '*.asc' | node tools/prepare-terrain.mjs

base='https://portal.csdi.gov.hk/server/services/common/landsd_rcd_1648571595120_89752/MapServer/WFSServer'
for layer in GEO_PLACE_NAME PLACE_NAME
do
  curl -fL "$base?service=WFS&version=2.0.0&request=GetFeature&typeNames=csdi:$layer&srsName=EPSG:2326&outputFormat=GEOJSON&count=10000" -o ".work/lands/$layer.json"
done
node tools/prepare-places.mjs .work/lands

curl -fL 'https://portal.csdi.gov.hk/server/services/common/wsd_rcd_1629267205232_96199/MapServer/WFSServer?service=WFS&version=2.0.0&request=GetFeature&typeNames=csdi:Impounding_Reservoirs&srsName=EPSG:2326&outputFormat=GEOJSON&count=100' -o .work/lands/reservoirs.json
npm run data
npm run build
npm test
```

| 本版資料 | SHA-256 |
| --- | --- |
| terrain.zip | `785718f462ae6de3c9e1fed2bf9fe5affe1c1d739c0a969fd62cf3680b4b33ab` |
| GEO_PLACE_NAME.json | `64efc88639fd4371aaa76a316e06926fd18be399fb4b9df7b4e84f50cf1e9108` |
| PLACE_NAME.json | `a7de9196f8fd6c1f9ea0ff499a478db453db90d11a264b89e66704f32ce7371d` |
| reservoirs.json | `f55a968df8a4112511f11d3bd405abbeb69f04fdd702244e03c6d452c6796d55` |
| terrain.deflate | `6c48b2249df221c273e87f037c78f8098d4d66696085d0e52f94119211bf1345` |
| places.deflate | `324282fc040439ad36847c13e9e22007cbf03e4462b5ea295a4b1e59c7109253` |
| flow.deflate | `286b45e10e6e214ac84a61d8cefdf05cf8cc3450ac96320d492a963edcbc2126` |
| water.json | `2293f486a78db1b0da064d4c9a71613876db276ebff15461c5b2bb5af2996e84` |
| streams.json | `63d3e95337234f200132d4ce558074ebc7d21ac175a801cffa1d5c7327e92989` |

`LICENSE` 適用於 DD365 程式碼。Lucide、fflate 及 qrcode-generator 的授權見 `NOTICES.txt`。原始地理資料的權屬和條款按上文處理。
