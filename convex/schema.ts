// 絶対厳守：編集前に必ずAI実装ルール(CLAUDE.md)を読む

import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // ユーザーテーブル（学習用のため平文パスワード）
  users: defineTable({
    username: v.string(),
    password: v.string(), // 学習用のため平文保存
  }),

  // ログイン試行記録テーブル
  loginAttempts: defineTable({
    username: v.string(),
    attemptedPassword: v.string(),
    success: v.boolean(),
    attackType: v.union(v.literal("normal"), v.literal("sql_injection"), v.literal("brute_force")),
    timestamp: v.number(),
    ipAddress: v.optional(v.string()),
  }).index("by_timestamp", ["timestamp"]),
});
