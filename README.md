# JD RESERVA 金帝國際車業 — 二手車營運儀表板

金帝國際車業有限公司（JD RESERVA）二手車營運網站，純靜態前端、可離線開啟。

## 頁面

| 頁面 | 內容 |
|------|------|
| `index.html` | 營運總覽：KPI、成交/收購趨勢、轉換率、庫存分類 |
| `buyers.html` | 買家管理（CRM）：名單搜尋、轉換概況 |
| `acquisition.html` | 收購進車：月趨勢、收購來源 |
| `inventory.html` | 車輛庫存：分類分布 |
| `sales.html` | 成交分析：業務員業績 |
| `finance.html` | 財會收付：應收／應付 |

## 結構

```
├── *.html            各頁面
└── assets/
    ├── data.js       彙整後的儀表板數據（非原始資料）
    ├── style.css     JD RESERVA 金黑主題（含 RWD）
    └── common.js     導覽與圖表共用函式
```

## 說明

- 數據來源為 ERP 範例資料庫，已**彙整成統計數字**並對應為二手車營運語意。
- 本儲存庫**不含任何 ERP 原始 Excel／CSV 資料**（見 `.gitignore`）。
