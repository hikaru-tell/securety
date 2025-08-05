// 絶対厳守：編集前に必ずAI実装ルール(CLAUDE.md)を読む

"use client";

import { useMutation } from "convex/react";
import { Terminal, Zap } from "lucide-react";
import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "../../convex/_generated/api";

interface AttackConsoleProps {
  onBruteForceSuccess: () => void;
}

export function AttackConsole({ onBruteForceSuccess }: AttackConsoleProps) {
  const [isAttacking, setIsAttacking] = useState(false);
  const [attackResult, setAttackResult] = useState<string>("");
  const [attackLog, setAttackLog] = useState<string[]>([]);

  const bruteForceAttack = useMutation(api.auth.bruteForceAttack);

  const commonPasswords = [
    "123456", "password", "admin", "12345678", "qwerty", 
    "123456789", "12345", "1234", "111111", "1234567",
    "admin123", "password123", "guest", "dev2024", "letmein"
  ];

  const handleBruteForce = async () => {
    setIsAttacking(true);
    setAttackResult("");
    setAttackLog([]);

    // ログアニメーション
    const logs: string[] = [];
    logs.push("[*] ブルートフォース攻撃を開始...");
    logs.push("[*] ターゲット: admin");
    logs.push(`[*] 辞書サイズ: ${commonPasswords.length} パスワード`);
    setAttackLog([...logs]);

    try {
      const result = await bruteForceAttack({
        username: "admin",
        passwordList: commonPasswords,
      });

      logs.push(`[*] 試行回数: ${result.attempts}`);
      
      if (result.success) {
        logs.push(`[+] 攻撃成功！パスワード発見: ${result.foundPassword}`);
        setAttackResult(`SUCCESS: パスワード "${result.foundPassword}" で突破成功！`);
        onBruteForceSuccess();
      } else {
        logs.push("[!] 攻撃失敗: パスワードを発見できませんでした");
        setAttackResult(result.message);
      }
      
      setAttackLog([...logs]);
    } catch (error) {
      logs.push("[!] エラーが発生しました");
      setAttackLog([...logs]);
      setAttackResult("攻撃中にエラーが発生しました");
    } finally {
      setIsAttacking(false);
    }
  };

  return (
    <Card className="bg-black/50 border-green-500">
      <CardHeader>
        <CardTitle className="text-green-500 flex items-center gap-2">
          <Terminal className="h-5 w-5" />
          攻撃コンソール
        </CardTitle>
        <CardDescription className="text-green-400">
          {'>> 様々な攻撃手法を試してみましょう'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Button
            onClick={handleBruteForce}
            disabled={isAttacking}
            variant="terminal"
            className="w-full flex items-center gap-2"
          >
            <Zap className="h-4 w-4" />
            {isAttacking ? "攻撃実行中..." : "ブルートフォース攻撃を実行"}
          </Button>
        </div>

        {attackLog.length > 0 && (
          <div className="bg-black/80 border border-green-500 rounded p-3 font-mono text-xs">
            {attackLog.map((log, index) => (
              <div key={index} className="text-green-400">
                {log}
              </div>
            ))}
          </div>
        )}

        {attackResult && (
          <Alert 
            className={attackResult.includes("SUCCESS") ? "border-green-500" : "border-orange-500"}
          >
            <AlertTitle className={attackResult.includes("SUCCESS") ? "text-green-500" : "text-orange-500"}>
              {attackResult.includes("SUCCESS") ? "攻撃成功" : "攻撃結果"}
            </AlertTitle>
            <AlertDescription className={attackResult.includes("SUCCESS") ? "text-green-400" : "text-orange-400"}>
              {attackResult}
            </AlertDescription>
          </Alert>
        )}

        <div className="text-green-400 text-xs">
          <p className="font-bold">攻撃手法の説明:</p>
          <ul className="list-disc list-inside ml-2 space-y-1">
            <li>ブルートフォース: よく使われるパスワードを総当たりで試行</li>
            <li>辞書攻撃: 事前に用意したパスワードリストを使用</li>
            <li>レート制限: 安全モードでは連続試行を制限</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}