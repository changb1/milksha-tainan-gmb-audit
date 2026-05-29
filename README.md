# 全臺南迷客夏 GMB 外帶/外送查核

這是一個純靜態資料查核頁，用於整理臺南市迷客夏門市、GMB 連結、GMB 外帶/外送人工稽核狀態，以及 Uber Eats / foodpanda 平台證據。

## 使用方式

直接開啟 `index.html` 即可使用。資料來源在 `stores-data.js`，更新門市或人工稽核結果時只需修改該檔。

## 欄位規則

- `gmbTakeout` 與 `gmbDelivery` 固定使用：`有`、`無`、`未標示`、`待確認`。
- Uber Eats 或 foodpanda 連結只代表平台證據，不自動等同 GMB 外送為有。
- `dataStatus` 用於標記 `待人工稽核`、`待補地址`、`資料種子` 等工作狀態。

## 第一版限制

- 不使用 Google Places API。
- GMB 外帶/外送欄位需人工點開 GMB 連結確認。
- `其他 Uber Eats 台南品牌頁列名門市` 是資料種子列，需後續拆分為正式門市資料列。
