# Catalogue Sync History

This file records changes made to the Supabase catalogue (`https://nvsbhydkrksslwsdeyhf.supabase.co`) so any sync can be audited or reverted cleanly.

## 2026-12-28 — Option A: Excel / Google Sheet Catalogue Sync

### Source & Backups
- **Source CSV snapshot:** [client_sheet_2026-12-28.csv](file:///d:/Downloads/Project%20Files/Store%20Vault%20-%20Copy/backups/client_sheet_2026-12-28.csv) (exported from the client's Google Sheet `gid=0`, matches uploaded `Gamers_Paradise__PS_games_list_&_price.xlsx`)
- **Pre-sync backups (created before any DB writes):**
  - [products_2026-12-28_pre-excel-sync.json](file:///d:/Downloads/Project%20Files/Store%20Vault%20-%20Copy/backups/products_2026-12-28_pre-excel-sync.json) (`639` original rows)
  - [store_settings_2026-12-28_pre-excel-sync.json](file:///d:/Downloads/Project%20Files/Store%20Vault%20-%20Copy/backups/store_settings_2026-12-28_pre-excel-sync.json) (`6` rows; `gameExtraData` had `568` keys)
  - [subscriptions_2026-12-28_pre-excel-sync.json](file:///d:/Downloads/Project%20Files/Store%20Vault%20-%20Copy/backups/subscriptions_2026-12-28_pre-excel-sync.json) (`1` row)
- **Sync script:** [sync_excel_catalog.cjs](file:///d:/Downloads/Project%20Files/Store%20Vault%20-%20Copy/backups/sync_excel_catalog.cjs)
- **Revert script:** [revert_from_backup.cjs](file:///d:/Downloads/Project%20Files/Store%20Vault%20-%20Copy/backups/revert_from_backup.cjs)
- **Machine-readable sync report:** [sync_report_2026-12-28.json](file:///d:/Downloads/Project%20Files/Store%20Vault%20-%20Copy/backups/sync_report_2026-12-28.json)

### Summary of Database Changes (Verified Live)
- **Total unique games parsed from Excel:** `167` (multiple slot copies such as `(a)`, `(b)`, `(c)`, `(1)`–`(20)` were deduplicated into a single row per game title)
- **Existing DB products matched & updated:** `112` (`108` available, `4` unavailable)
  - Includes `NINJA GAIDEN 2 Black`, which matched case-insensitively to an existing DB row and was updated in place (`PS5 Primary: 800Rs`, `PS5 Secondary: 700Rs`, `isAvailable: true`) with zero duplicate created.
  - Existing covers, descriptions, trailers, and screenshots were preserved.
- **New Excel games inserted:** `55` (`54` available, `1` unavailable)
- **Total DB products after sync:** `694` (`639` original + `55` new; **0 deleted**, **0 case-insensitive duplicate titles**)
- **Storefront visibility (`store_settings.gameExtraData.<title>.isAvailable`):**
  - **Available (`isAvailable: true`):** `162`
  - **Hidden (`isAvailable: false`):** `532` (`5` unavailable Excel titles + `527` unmatched non-Excel DB titles)
  - **Note:** `extraDataKeys` = `694` (1-to-1 with `products`).

### Excel Games Marked Unavailable (Zero Available Slots)
- `DEATH STRANDING 2 ON THE BEACH PS5`
- `Need for Speed™ Heat`
- `Tekken 8 PS5`
- `WWE 2K25 PS4/PS5`
- `Cricket 24`

### Unmatched PS-Tagged DB Games Hidden (Not Deleted)
- `Assassin's Creed Odyssey PS4/PS5`
- `Forza Horizon 5 PS5`
- `DOOM The Dark Ages PS5`
- `Dying Light PS4/PS5`
- `NBA 2K26 PS4/PS5`
- `Dying Light 2 Stay Human PS4/PS5`
- `Call of Duty Black Ops 7 PS4/PS5`
- `Diablo IV Lord of Hatred PS4/PS5`
- `UFC 5 PS5`
- `Gotham Knights PS5`
- `Sid Meier's Civilization VII PS4/PS5`
- `FINAL FANTASY XVI PS5`
- `STARFIELD PS5`
- `NBA 2K27 PS5`
- `STAR WARS Zero Company PS5`
- `UFC 6 ULTMATE EDITION PS5`
- `Baldur's Gate 3 PS5`
- `LEGO BATMAN Legacy of the Dark Knight PS5`
- `Resident Evil 2-3-4`
- `dragon ball sparking ps5`

### Pricing Structure Stored
- `products.variants`: exact per-console + per-access monthly rent options from Excel:
  - `"PS5 Primary"`, `"PS5 Secondary"`, `"PS4 Primary"`, `"PS4 Secondary"`
- `products.price` / `products.rentPrice`: lowest available monthly price formatted as `"${minPrice}Rs"`
- `products.originalPrice` / `gameExtraData.<title>.officialStorePrice`: Excel MRP when present
- `products.categories`: `['Store', ...(hasPS5 ? ['PS5'] : []), ...(hasPS4 ? ['PS4'] : [])]`
- PS Plus Extra & Deluxe pricing in `src/utils/sheetAvailability.ts` (`DEFAULT_PS_PLUS_DATA`) already matched the Excel sheet.

### Flagged Excel Quirks to Review with Client
1. **`A Quiet Place The Road Ahead` (sheet rows 20–21):** Excel lists `PS5 Primary` at **₹250/mo** and `PS5 Non-Primary (Secondary)` at **₹300/mo** (Secondary is higher than Primary). Stored faithfully as written — confirm with client if reversed.
2. **Row 582 typo (`xc`):** Ignored during parsing.
3. **Newly inserted games (`55` titles):** Created without custom cover URLs yet; they can be given covers/descriptions from the Admin Panel or Steam lookup.

### Code Changes Made for Option A
- [server.js](file:///d:/Downloads/Project%20Files/Store%20Vault%20-%20Copy/backend/server.js): `POST /api/products` and `PUT /api/products/:title` persist `isAvailable` and `officialStorePrice` inside `store_settings.gameExtraData` (no SQL `ALTER TABLE` needed).
- [StoreContext.tsx](file:///d:/Downloads/Project%20Files/Store%20Vault%20-%20Copy/src/context/StoreContext.tsx): Added `isAvailable?: boolean` to `Game`, exported `isGameAvailable()`, and filtered `mergedShopGames` by availability.
- [Hero.tsx](file:///d:/Downloads/Project%20Files/Store%20Vault%20-%20Copy/src/components/Hero.tsx), [HomeSections.tsx](file:///d:/Downloads/Project%20Files/Store%20Vault%20-%20Copy/src/components/HomeSections.tsx), [ShopGames.tsx](file:///d:/Downloads/Project%20Files/Store%20Vault%20-%20Copy/src/components/ShopGames.tsx), [Navbar.tsx](file:///d:/Downloads/Project%20Files/Store%20Vault%20-%20Copy/src/components/Navbar.tsx): Hide games where `isAvailable === false`.
- [GameDetailsView.tsx](file:///d:/Downloads/Project%20Files/Store%20Vault%20-%20Copy/src/components/GameDetailsView.tsx): Reads exact per-console + per-access monthly prices (`PS5 Primary`, `PS5 Secondary`, `PS4 Primary`, `PS4 Secondary`) from `game.variants`, hides unsupported console/access options, handles direct links to unavailable games cleanly, and filters `More Games Like This` to available games only.
- [AdminDashboard.tsx](file:///d:/Downloads/Project%20Files/Store%20Vault%20-%20Copy/src/components/AdminDashboard.tsx): Added **Status** filter (`All / Available Only / Hidden Only`), `AVAILABLE` / `HIDDEN` row badges, a 1-click **Available / Hidden** toggle button per row, and an **Available on Storefront** checkbox in the Edit/Add Game modal.

### How to Revert Completely
Run from the project root:

```powershell
node backups/revert_from_backup.cjs
```

This restores `products`, `store_settings`, and `subscriptions` back to the pre-sync JSON snapshots in `backups/`.
