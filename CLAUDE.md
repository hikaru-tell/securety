# Claude Code 実行ルール

// 絶対厳守：編集前に必ずAI実装ルールを読む

## 【最優先】セッション必須事項

### セッション開始時の義務

1. 常に日本語で応答
2. 段階的実装（小さな単位で進める）
3. **フィードバック処理**: セッション開始時に`.claude/feedbacks.md`と`.claude/feedbacks.local.md`を必ず確認
4. **段階的TODO管理**:
   - 最初は調査・検索・TODOリスト再構成のTODOのみ作成
   - 依頼内容の調査・検索完了後、その内容に応じてタスクを再構成

## 【重要】MCP統合運用

### 必須MCP使用順序

1. **devtools-mcp**: 開発サーバー管理（npm run devの代替）
2. **context7-mcp**: ライブラリドキュメント調査
   -> convexについては、.claude/convex_rules.mdも参照
3. **convex-mcp**: バックエンドデータ確認
4. **playwright-mcp**: ブラウザテスト自動化
5. **figma-mcp**: デザイン確認・実装
6. **magicui-mcp**: UIコンポーネント調査・実装
7. **sequential-thinking**: 複雑な問題解決・思考支援

### MCP実行パターン

```bash
# 開発サーバー起動
devtools-mcp: dev-server start

# ライブラリ調査
context7-mcp: resolve-library-id → get-library-docs

# データ確認
convex-mcp: status → tables → data

# ブラウザテスト
playwright-mcp: navigate → snapshot → click

# Figma確認
figma-mcp: get-figma-data → download-images

# Magic UI確認・実装
magicui-mcp: getUIComponents → getTextAnimations → getButtons → getSpecialEffects

# 複雑な問題解決・思考支援
sequential-thinking: sequentialthinking → 段階的分析 → 仮説検証
```

## 【プロジェクト構成】

### 技術スタック

- **フレームワーク**: Next.js + TypeScript
- **バックエンド**: Convex（DB/認証/ストレージ）
- **UI**: shadcn/ui + Tailwind CSS
- **フォーム**: react-hook-form + zod
- **日時**: dayjs

### 必須コマンド

```bash
# 品質チェック
npm run lint          # Biome リンター
npx convex dev --once  # Convex エラー確認
npm run build         # 本番ビルド確認

# UI追加
yes | npx shadcn@latest add [component]
```

## 【実装ワークフロー】

### 標準作業手順（MECE）

1. **調査フェーズ**
   - figma-mcp でデザイン確認
   - context7-mcp でライブラリ仕様確認
   - magicui-mcp でUIコンポーネント調査
   - codebase_search で既存実装調査

2. **設計フェーズ**
   - "think hard" で詳細計画作成
   - **sequential-thinking**: 複雑な設計問題の段階的分析
   - convex-mcp でスキーマ設計確認
   - アーキテクチャ決定

3. **実装フェーズ**
   - Convex関数 → フロントエンド の順序
   - 各ステップでコミット
   - devtools-mcp で開発サーバー管理

4. **検証フェーズ**
   - playwright-mcp で自動テスト
   - convex-mcp でデータ検証
   - 品質チェックコマンド実行

### コード実装ルール

#### ファイル先頭コメント必須

**全てのソースファイル** （.ts, .tsx, .js, .jsx） の **1行目** に必ず以下を記載：

```typescript
// 絶対厳守：編集前に必ずAI実装ルール(CLAUDE.md)を読む
```

**適用対象**:

- 新規作成ファイル: 必ず先頭に追加
- 既存ファイル編集時: コメントがない場合は必ず追加
- 例外なし: 全てのTypeScript/JavaScriptファイル

**記載例**:

```typescript
// 絶対厳守：編集前に必ずAI実装ルール(CLAUDE.md)を読む

export default function Component() {
  // 実装内容
}
```

## 【品質管理】

### 必須チェック項目

- [ ] TypeScript型エラー解消
- [ ] Biome lintエラー解消
- [ ] Convex関数動作確認
- [ ] ブラウザテスト実行
- [ ] レスポンシブ対応確認

### 品質保証コマンド

```bash
# 品質チェック実行順序
npx convex dev --once   # 1. Convex確認
npm run lint           # 2. コード品質
npm run build          # 3. ビルド確認
```

## 【緊急時対応】

### トラブルシューティング

````bash
# Convexエラー時
npx convex dev --once

# 型エラー時
npm run lint

# 開発サーバー問題時
devtools-mcp: dev-server restart

### 回復手順

1. **エラー特定**: 該当MCPで状況確認
2. **問題分析**: sequential-thinking で根本原因を段階的分析
3. **段階的修正**: 小さな単位で問題解決
4. **動作確認**: playwright-mcp で検証

## 【複雑な問題解決】

### sequential-thinking 活用パターン

#### 必須使用場面

- **複雑な実装設計**: アーキテクチャ決定、技術選択
- **問題分析**: バグ原因調査、パフォーマンス問題特定
- **要件分析**: 機能設計、UI/UX設計検討
- **リファクタリング計画**: 既存コード改善戦略
- **トラブルシューティング**: 段階的問題解決

#### 実行パターン

```typescript
// 1. 問題の理解と分解
sequential-thinking: 問題定義 → 要因分析 → 仮説生成

// 2. 解決策の検討
sequential-thinking: 選択肢検討 → 評価基準設定 → 最適解選択

// 3. 実装計画の策定
sequential-thinking: 設計分析 → リスク評価 → 実装順序決定
````

#### 他MCPとの組み合わせ

- **context7-mcp**: ライブラリ選択時の比較検討
- **convex-mcp**: スキーマ設計の複雑な決定
- **figma-mcp**: デザイン実装の技術的課題分析
- **playwright-mcp**: テスト戦略の設計

## 【禁止事項】

- `npm run dev` の直接使用（devtools-mcp必須）
- MCPを経由しない開発サーバー操作
- コミットなしでの大幅変更
- 日本語以外での応答
- 段階的実装を無視した一括実装

---

**注意**: このルールはClaude Codeの効率的運用のためMECE原則で構成されています。各セクションは独立しており、順序通りに実行してください。
