// 絶対厳守：編集前に必ずAI実装ルール(CLAUDE.md)を読む

import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// ログイン試行を記録する内部関数
async function recordLoginAttempt(
  ctx: { db: any },
  username: string,
  attemptedPassword: string,
  success: boolean,
  attackType: "normal" | "sql_injection" | "brute_force",
) {
  await ctx.db.insert("loginAttempts", {
    username,
    attemptedPassword,
    success,
    attackType,
    timestamp: Date.now(),
  });
}

// 脆弱なログイン処理（SQLインジェクション体験用）
export const vulnerableLogin = mutation({
  args: {
    username: v.string(),
    password: v.string(),
  },
  returns: v.object({
    success: v.boolean(),
    message: v.string(),
    userId: v.optional(v.id("users")),
    simulatedQuery: v.optional(v.string()),
  }),
  handler: async (ctx, args) => {
    const { username, password } = args;

    // SQLインジェクション検出
    const isSqlInjection =
      password.includes("'") ||
      password.includes("OR") ||
      password.includes("--") ||
      password.includes("/*");

    const attackType = isSqlInjection ? "sql_injection" : "normal";

    // 模擬SQLクエリの生成（実際のSQLではない）
    const simulatedQuery = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;

    // SQLインジェクション判定（' OR '1'='1などで突破可能）
    if (
      isSqlInjection &&
      (password.includes("' OR '1'='1") ||
        password.includes("' OR 1=1") ||
        password.includes("' OR true"))
    ) {
      // 攻撃成功
      const users = await ctx.db.query("users").collect();
      const adminUser = users.find((u) => u.username === "admin");

      await recordLoginAttempt(ctx, username, password, true, attackType);

      return {
        success: true,
        message: "ACCESS GRANTED - SQLインジェクション成功！",
        userId: adminUser?._id,
        simulatedQuery,
      };
    }

    // 通常のログイン処理
    const users = await ctx.db.query("users").collect();
    const user = users.find((u) => u.username === username && u.password === password);

    await recordLoginAttempt(ctx, username, password, !!user, attackType);

    if (user) {
      return {
        success: true,
        message: "ログイン成功",
        userId: user._id,
        simulatedQuery,
      };
    }

    return {
      success: false,
      message: "ユーザー名またはパスワードが正しくありません",
      simulatedQuery,
    };
  },
});

// 安全なログイン処理
export const secureLogin = mutation({
  args: {
    username: v.string(),
    password: v.string(),
  },
  returns: v.object({
    success: v.boolean(),
    message: v.string(),
    userId: v.optional(v.id("users")),
  }),
  handler: async (ctx, args) => {
    const { username, password } = args;

    // 入力値のサニタイズ（簡易版）
    const sanitizedUsername = username.replace(/[^a-zA-Z0-9]/g, "");
    const sanitizedPassword = password.replace(/[^a-zA-Z0-9!@#$%^&*]/g, "");

    // プリペアドステートメント風の処理
    const users = await ctx.db.query("users").collect();
    const user = users.find(
      (u) => u.username === sanitizedUsername && u.password === sanitizedPassword,
    );

    const attackType =
      username !== sanitizedUsername || password !== sanitizedPassword ? "sql_injection" : "normal";

    await recordLoginAttempt(ctx, username, password, !!user, attackType);

    if (user) {
      return {
        success: true,
        message: "ログイン成功",
        userId: user._id,
      };
    }

    return {
      success: false,
      message: "ユーザー名またはパスワードが正しくありません",
    };
  },
});

// ブルートフォース攻撃シミュレーション
export const bruteForceAttack = mutation({
  args: {
    username: v.string(),
    passwordList: v.array(v.string()),
  },
  returns: v.object({
    success: v.boolean(),
    message: v.string(),
    attempts: v.number(),
    foundPassword: v.optional(v.string()),
  }),
  handler: async (ctx, args) => {
    const { username, passwordList } = args;
    let attempts = 0;

    // レート制限チェック（安全モード時）
    const recentAttempts = await ctx.db
      .query("loginAttempts")
      .withIndex("by_timestamp")
      .filter((q) =>
        q.and(
          q.eq(q.field("username"), username),
          q.gte(q.field("timestamp"), Date.now() - 60000), // 1分以内
        ),
      )
      .collect();

    if (recentAttempts.length > 10) {
      return {
        success: false,
        message: "アカウントがロックされました（レート制限）",
        attempts: 0,
      };
    }

    // パスワードリストを試行
    for (const password of passwordList) {
      attempts++;

      const users = await ctx.db.query("users").collect();
      const user = users.find((u) => u.username === username && u.password === password);

      await recordLoginAttempt(ctx, username, password, !!user, "brute_force");

      if (user) {
        return {
          success: true,
          message: `ブルートフォース攻撃成功！${attempts}回目の試行でパスワードを発見`,
          attempts,
          foundPassword: password,
        };
      }
    }

    return {
      success: false,
      message: `${attempts}回の試行後、パスワードを発見できませんでした`,
      attempts,
    };
  },
});

// ログイン試行履歴の取得
export const getLoginAttempts = query({
  args: {},
  returns: v.array(
    v.object({
      _id: v.id("loginAttempts"),
      _creationTime: v.number(),
      username: v.string(),
      attemptedPassword: v.string(),
      success: v.boolean(),
      attackType: v.union(
        v.literal("normal"),
        v.literal("sql_injection"),
        v.literal("brute_force"),
      ),
      timestamp: v.number(),
      ipAddress: v.optional(v.string()),
    }),
  ),
  handler: async (ctx) => {
    const attempts = await ctx.db
      .query("loginAttempts")
      .withIndex("by_timestamp")
      .order("desc")
      .take(50);

    return attempts;
  },
});

// ログイン試行履歴のクリア
export const clearLoginAttempts = mutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    const attempts = await ctx.db.query("loginAttempts").collect();
    for (const attempt of attempts) {
      await ctx.db.delete(attempt._id);
    }
    return null;
  },
});
