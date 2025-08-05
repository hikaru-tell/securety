// 絶対厳守：編集前に必ずAI実装ルール(CLAUDE.md)を読む

import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// 初期ユーザーデータのセットアップ
export const seedUsers = mutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    // 既存のユーザーをチェック
    const existingUsers = await ctx.db.query("users").collect();

    if (existingUsers.length > 0) {
      console.log("ユーザーは既に存在します");
      return null;
    }

    // デモ用ユーザーの作成
    const demoUsers = [
      { username: "admin", password: "admin123" },
      { username: "user", password: "password" },
      { username: "guest", password: "guest" },
      { username: "developer", password: "dev2024" },
    ];

    for (const user of demoUsers) {
      await ctx.db.insert("users", user);
    }

    console.log("初期ユーザーデータを作成しました");
    return null;
  },
});

// 全ユーザーの取得（デバッグ用）
export const getAllUsers = query({
  args: {},
  returns: v.array(
    v.object({
      _id: v.id("users"),
      _creationTime: v.number(),
      username: v.string(),
      password: v.string(),
    }),
  ),
  handler: async (ctx) => {
    return await ctx.db.query("users").collect();
  },
});
