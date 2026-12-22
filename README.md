# 符文戰場練習

呢隻 game 係非牟利作品，此網站僅供自己練習使用，唔係官方產品，同 Riot Games 無關。

This is a non-commercial fan-made practice tool for personal use only. It is not an official product and is not affiliated with or endorsed by Riot Games. Riftbound and all related names, characters and card images are trademarks and copyright of Riot Games.

## v1.4 beta · Arcane Royal

同一 GitHub Pages 網址，以新版 3D 戰場、直／橫向 UX、自組牌組、第一至第三彈分類及修正版原規則引擎作預設入口。Godot Web 渲染與原 JavaScript 規則引擎整合，並非完整 native iOS/GDScript 移植。

- 原版 v1.3 beta 完整 loader 保留為 `legacy.html`；原有 `assets-src/*.b64`、manifest data URI、PeerJS 及 Three.js 載入順序均保留。新版房間碼與完整原版教學未移植，透過設定／連線／教學入口可開啟原版。
- 本機舊版牌組儲存 key 不變。新版第一次開啟時會只讀取舊儲存資料並匯入副本；如需要可在設定手動匯入。私人 Preview 屬另一 origin，請先使用匯出／備份碼再匯入。
- Service worker cache bumped to v1.4 beta. Existing web app manifest ID, scope and start URL are unchanged.
- Full release notes, engine provenance and testing instructions: [ARCANEROYAL.md](ARCANEROYAL.md).
- Release gate: `node check.js`, `node scripts/check-audit.cjs`, `python scripts/check-art.py`; open the GitHub Pages root in Safari before publishing. A real iPhone Safari and full multiplayer regression have not been certified.
