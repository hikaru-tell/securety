// 絶対厳守：編集前に必ずAI実装ルール(CLAUDE.md)を読む

"use client";

import { InfoIcon, Shield, ShieldAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface ExplanationPanelProps {
  attackType: "sql_injection" | "brute_force" | null;
  isVisible: boolean;
}

export function ExplanationPanel({ attackType, isVisible }: ExplanationPanelProps) {
  if (!isVisible || !attackType) return null;

  const explanations = {
    sql_injection: {
      title: "SQLインジェクション攻撃",
      icon: ShieldAlert,
      description: "データベースクエリに悪意のあるコードを挿入する攻撃手法",
      howItWorks: [
        "入力値がそのままSQLクエリに組み込まれる",
        "' OR '1'='1 により、WHERE句が常に真になる",
        "認証をバイパスしてログイン可能",
      ],
      whyDangerous: [
        "データベースの全データにアクセス可能",
        "データの改ざん・削除が可能",
        "管理者権限の奪取",
      ],
      howToPrevent: [
        "プリペアドステートメントの使用",
        "入力値のエスケープ処理",
        "ホワイトリスト方式での入力検証",
        "最小権限の原則でDBユーザーを設定",
      ],
    },
    brute_force: {
      title: "ブルートフォース攻撃",
      icon: ShieldAlert,
      description: "総当たりでパスワードを推測する攻撃手法",
      howItWorks: [
        "一般的なパスワードリストを使用",
        "大量の試行を高速で実行",
        "弱いパスワードは短時間で突破可能",
      ],
      whyDangerous: ["アカウントの不正アクセス", "個人情報の漏洩", "なりすましによる被害"],
      howToPrevent: [
        "レート制限の実装",
        "アカウントロック機能",
        "二要素認証（2FA）の導入",
        "強力なパスワードポリシー",
        "CAPTCHAの実装",
      ],
    },
  };

  const explanation = explanations[attackType];

  return (
    <Card className="bg-black/80 border-yellow-500 animate-pulse">
      <CardHeader>
        <CardTitle className="text-yellow-500 flex items-center gap-2">
          <explanation.icon className="h-5 w-5" />
          {explanation.title}
        </CardTitle>
        <CardDescription className="text-yellow-400">{explanation.description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert className="border-yellow-500 bg-black/50">
          <InfoIcon className="h-4 w-4 text-yellow-500" />
          <AlertTitle className="text-yellow-500">攻撃の仕組み</AlertTitle>
          <AlertDescription className="text-yellow-400">
            <ul className="list-disc list-inside space-y-1 mt-2">
              {explanation.howItWorks.map((item, index) => (
                <li key={index} className="text-sm">
                  {item}
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>

        <Alert className="border-red-500 bg-black/50">
          <ShieldAlert className="h-4 w-4 text-red-500" />
          <AlertTitle className="text-red-500">なぜ危険なのか</AlertTitle>
          <AlertDescription className="text-red-400">
            <ul className="list-disc list-inside space-y-1 mt-2">
              {explanation.whyDangerous.map((item, index) => (
                <li key={index} className="text-sm">
                  {item}
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>

        <Alert className="border-green-500 bg-black/50">
          <Shield className="h-4 w-4 text-green-500" />
          <AlertTitle className="text-green-500">防御方法</AlertTitle>
          <AlertDescription className="text-green-400">
            <ul className="list-disc list-inside space-y-1 mt-2">
              {explanation.howToPrevent.map((item, index) => (
                <li key={index} className="text-sm">
                  {item}
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
