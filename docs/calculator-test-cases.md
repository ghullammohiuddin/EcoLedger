# Carbon Footprint Calculator Test Cases

> **Note:** All emission factor numbers below are **Sample (demo data)** values matching `backend/prisma/seed/index.ts`. They are for testing and demonstration only.

## Scope & Unit Rules
- **ELECTRICITY** → `SCOPE_2` (base unit: `kWh`; supported conversions: `MWh` → `× 1000 kWh`)
- **FUEL** → `SCOPE_1` (base unit: `liters`; supported conversions: `gallons` → `× 3.785411784 liters`, `mL` → `÷ 1000 liters`)
- **WATER** → `SCOPE_3` (base unit: `cubic meters`; supported conversions: `m3` alias, `liters` → `÷ 1000 cubic meters`)
- **TRAVEL** → `SCOPE_3` (base unit: `kilometers`; supported conversions: `km` alias, `miles` → `× 1.609344 kilometers`, `meters` → `÷ 1000 kilometers`)
- **PURCHASED_GOODS** → `SCOPE_3` (base unit: `USD`; simplified spend-based factor)
- **Rounding:** results rounded to **4 decimal places** (`kgCO2e`).

## Test Case Table

| ID | Resource Type | Input Quantity | Input Unit | Factor (`kgCO2e / base unit`) | Factor Unit | Scope | Conversion Applied | Expected `kgCO2e` | Expected Result |
|---|---|---|---|---|---|---|---|---|---|
| TC-01 | `ELECTRICITY` | `1000` | `kWh` | `0.45` | `kWh` | `SCOPE_2` | none | `450` | Pass |
| TC-02 | `ELECTRICITY` | `2.5` | `MWh` | `0.45` | `kWh` | `SCOPE_2` | `2.5 × 1000 = 2500 kWh` | `1125` | Pass |
| TC-03 | `FUEL` | `200` | `liters` | `2.68` | `liters` | `SCOPE_1` | none | `536` | Pass |
| TC-04 | `FUEL` | `10` | `gallons` | `2.68` | `liters` | `SCOPE_1` | `10 × 3.785411784 = 37.85411784 L` | `101.449` | Pass |
| TC-05 | `WATER` | `50` | `cubic meters` | `0.35` | `cubic meters` | `SCOPE_3` | none | `17.5` | Pass |
| TC-06 | `WATER` | `5000` | `liters` | `0.35` | `cubic meters` | `SCOPE_3` | `5000 ÷ 1000 = 5 m³` | `1.75` | Pass |
| TC-07 | `TRAVEL` | `350` | `kilometers` | `0.18` | `kilometers` | `SCOPE_3` | none | `63` | Pass |
| TC-08 | `TRAVEL` | `100` | `miles` | `0.18` | `kilometers` | `SCOPE_3` | `100 × 1.609344 = 160.9344 km` | `28.9682` | Pass |
| TC-09 | `PURCHASED_GOODS` | `1200` | `USD` | `0.5` | `USD` | `SCOPE_3` | none | `600` | Pass |
| TC-10 | `ELECTRICITY` | `0` | `kWh` | `0.45` | `kWh` | `SCOPE_2` | — | Error | Reject (`QUANTITY_INVALID`: must be > 0) |
| TC-11 | `FUEL` | `-15` | `liters` | `2.68` | `liters` | `SCOPE_1` | — | Error | Reject (`QUANTITY_INVALID`: must be > 0) |
| TC-12 | `ELECTRICITY` | `100` | `liters` | `0.45` | `kWh` | `SCOPE_2` | — | Error | Reject (`UNIT_INCOMPATIBLE`) |
| TC-13 | `ELECTRICITY` | `100` | `kWh` | `-0.45` | `kWh` | `SCOPE_2` | — | Error | Reject (`FACTOR_INVALID`: must be > 0) |
| TC-14 | `ELECTRICITY` | `100` | `kWh` | `0.45` → edited to `0.60` | `kWh` | `SCOPE_2` | Snapshot immutable | Stored record remains `45` (`snapshot.kgCO2ePerUnit = 0.45`) | Pass |
| TC-15 | `FUEL` | `33.3333` | `liters` | `2.68` | `liters` | `SCOPE_1` | Rounding to 4 decimals | `89.3332` | Pass |
