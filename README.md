# 符文戰場練習

呢隻 game 係非牟利作品，此網站僅供自己練習使用，唔係官方產品，同 Riot Games 無關。

This is a non-commercial fan-made practice tool for personal use only. It is not an official product and is not affiliated with or endorsed by Riot Games. Riftbound and all related names, characters and card images are trademarks and copyright of Riot Games.

## v2.0a · Arcane Royal

[開始遊戲](https://dmc-kenneth.github.io/riftbound-practice/)

- Godot 介面支援直向及橫向顯示。保留現有戰場佈局、AI 對戰、自組牌組與房間碼連線功能。
- 無極道場包含七章共 21 課，修正多單位進攻、法術對決、重試與過關判定，並改善繁體中文排版。
- 原有正式版的儲存鍵及網頁應用程式識別碼維持不變。私人預覽版的牌組如需轉移，請使用牌組備份碼。
- 連線對戰雙方須使用相同版本。更新後可在開場或主頁下方確認版本號。
- 技術說明及測試方法見 [NATIVE-UI.md](NATIVE-UI.md)。

## v1.4 · Arcane Royal

同一 GitHub Pages 網址，以新版 3D 戰場、直／橫向 UX、自組牌組、第一至第三彈分類及修正版原規則引擎作預設入口。Godot Web 渲染與原 JavaScript 規則引擎整合，並非完整 native iOS/GDScript 移植。

- 原版 v1.3 beta 完整 loader 保留為 `legacy.html`；原有 `assets-src/*.b64`、manifest data URI、PeerJS 及 Three.js 載入順序均保留。新版房間碼與完整原版教學未移植，透過設定／連線／教學入口可開啟原版。
- 本機舊版牌組儲存 key 不變。新版第一次開啟時會只讀取舊儲存資料並匯入副本；如需要可在設定手動匯入。私人 Preview 屬另一 origin，請先使用匯出／備份碼再匯入。
- v1.4 包含最新私人測試修正：休眠牌灰色橫放、金幣符能支付選擇、老千雙方選擇、音樂音效設定、帝王聖旨同回合戰鬥及法術傷害觸發。
- Service worker cache bumped to v1.4. Existing web app manifest ID, scope and start URL are unchanged.
- Full release notes, engine provenance and testing instructions: [ARCANEROYAL.md](ARCANEROYAL.md).
- Release gate: `node check.js`, `node scripts/check-imperial.cjs`, `node scripts/check-gold.cjs`, `node scripts/check-audit.cjs`, `python scripts/check-art.py`; open the GitHub Pages root in Safari before publishing. A real iPhone Safari and full multiplayer regression have not been certified.
