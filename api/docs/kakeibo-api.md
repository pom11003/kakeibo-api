# mse家計簿 API
<br>

## 1. 概要

本APIは、Next.jsで作成した家計簿アプリから利用されることを想定している。

記録の登録・取得・更新・削除、および月別集計を行うためのAPIを提供する。


<br>

## 2.リソース設計

本アプリで扱う主なリソースは以下の通りとする。

| リソース   | 説明                               |
| ---------- | ---------------------------------- |
| records    | 収入・支出の明細                   |
| categories | カテゴリ（食費、交通費、給料など） |
| summary    | 月別の集計                         |

<br>

## 3.エンドポイントの一覧
<!-- APIのURLを記載。APIが複数ある場合は一つひとつその概要を説明。 -->
<!-- 
URL        → どこへ？
Method     → 何をする？
Body       → 何を渡す？ -->
<!-- 
Request: { フィールド: 型 }
Response: { フィールド: 型 } -->


### records
| Method | URL                | 意味     |
| ------ | ------------------ | -------- |
| GET    | `/api/records`     | 一覧取得 |
| GET    | `/api/records/:id` | 1件取得  |
| POST   | `/api/records`     | 新規作成 |
| PATCH  | `/api/records/:id` | 更新     |
| DELETE | `/api/records/:id` | 削除     |
<!-- PATCH : 一部だけ直す -->

### summary
| Method | URL                    | 意味     |
| ------ | ---------------------- | -------- |
| GET    | `/api/summary/monthly` | 月次集計 |


---
### GET /api/records
…記録の一覧を取得する

Request: Query { date?: string, category?: string }   
Response 200: { records: Record[] }

#### Response 200
```json
{
  "records": [
    {
      "id": 1,
      "type": "expense",
      "amount": 1200,
      "category": "食費",
      "memo": "ランチ",
      "date": "2025-12-01"
    }
  ]
}

```
#### Error Response
- 500 Internal Server Error : サーバー側の予期せぬエラー

---

### GET /api/records/{id}
…記録を1件取得する

Request: Params { id: string }.  
Response 200: { record: Record }

#### Response 200
```json
{
  "record": {
    "id": 1,
    "type": "expense",
    "amount": 1200,
    "category": "食費",
    "memo": "ランチ",
    "date": "2025-12-01"
  }
}
```

#### Error Response
- 404 Not Found : 指定したIDの記録が存在しない
---


### POST /api/records
…記録を1件追加する


Request: Body { type: "income" | "expense", amount: number, category: string, date: string, memo?: string }

Response 201: { record: Record }

#### Request Body
```json
{
  "type": "expense",
  "amount": 1200,
  "category": "食費",
  "memo": "ランチ",
  "date": "2025-12-01"
}


#### Error Response
- 400 Bad Request : 入力値が不正



---

### PATCH /api/records/{id}
…記録の一部を更新する

Request: Params { id: string }, Body { amount?: number, category?: string, memo?: string }
Response 200: { record: Record }

#### Request Body
```json
{
  "amount": 1500,
  "memo": "ディナー"
}
```
#### Error Response
- 400 Bad Request : 入力値が不正
- 404 Not Found : 対象の記録が存在しない

---


### DELETE /api/records/{id}
…記録を削除する

Request: Params { id: string }

Response 204: No Content (削除に成功)


#### Error Response
- 404 Not Found : 対象の記録が存在しない


---

### GET /api/summary/monthly
…月別の記録を取得。recordsを集計した情報を返す。

Request: Query { month: string }

Response 200: {
  month: string,
  income: number,
  expense: number,
  balance: number,
  byCategory: { category: string, amount: number }[]
}
#### Response 200
```json
{
  "month": "2025-12",
  "income": 120000,
  "expense": 80000,
  "balance": 40000,
  "byCategory": [
    {
      "category": "食費",
      "amount": 30000
    },
    {
      "category": "交通費",
      "amount": 10000
    }
  ]
}
```

#### Query Parameters
| name  | type   | required | description   |
| ----- | ------ | -------- | ------------- |
| month | string | yes      | YYYY-MMの形式 |

#### Error Response
- 400 Bad Request : month の形式が不正

---
### Query Parameters
以下のパラメータは GET /api/records で使用可能。
<!-- 条件を指定する、絞り込み条件、URLの一部 -->

| name     | type   | required | description          |
| -------- | ------ | -------- | -------------------- |
| date     | string | no       | YYYY-MM-DD 形式      |
| category | string | no       | カテゴリ名（文字列） |
| type     | string | no       | income / expense     |
| memo     | string | no       | メモ（部分一致）     |

<br>

## 4.型定義（共通）

### Record
```json
{ 
  id: string,
  type: "income" | "expense",
  amount: number,
  category: string,
  date: string,
  memo?: string
}
```
### MonthlySummary
```json
{
  month: string,
  income: number,
  expense: number,
  balance: number,
  byCategory: { category: string, amount: number }[]
}
```

<br>

## 5.Error Response Format（共通）

Response 400 / 404
```json
{
  "error": {
    "code": "INVALID_REQUEST",
    "message": "入力内容が正しくありません"
  }
}
```

