// 絶対厳守：編集前に必ずAI実装ルール(CLAUDE.md)を読む

"use client";

import { Shield, ShieldOff, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SqlInjectionDialog } from "@/components/SqlInjectionDialog";

interface ModeToggleProps {
  vulnerableMode: boolean;
  onToggle: () => void;
}

export function ModeToggle({ vulnerableMode, onToggle }: ModeToggleProps) {
  return (
    <Card className={vulnerableMode ? "bg-black/50 border-green-500" : "bg-white border-gray-200 shadow-lg"}>
      <CardHeader>
        <CardTitle className={`flex items-center gap-2 ${
          vulnerableMode ? "text-green-500" : "text-gray-800"
        }`}>
          {vulnerableMode ? (
            <ShieldOff className="h-5 w-5 text-red-500" />
          ) : (
            <Shield className="h-5 w-5 text-blue-600" />
          )}
          セキュリティモード
        </CardTitle>
        <CardDescription className={vulnerableMode ? "text-green-400" : "text-gray-600"}>
          現在: {vulnerableMode ? "脆弱モード（学習用）" : "安全モード"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button
          onClick={onToggle}
          variant={vulnerableMode ? "destructive" : "destructive"}
          className="w-full bg-red-600 hover:bg-red-700 text-white border-red-600 hover:border-red-700"
        >
          {vulnerableMode ? "安全モードに切り替え" : "脆弱モードに切り替え"}
        </Button>

        <div className="mt-4 text-xs space-y-2">
          {vulnerableMode ? (
            <div className="text-red-400">
              <div className="flex items-center justify-between">
                <p className="font-bold">⚠️ 警告: 脆弱モード</p>
                <SqlInjectionDialog>
                  <Button variant="outline" size="sm" className="h-6 px-2 text-xs">
                    <Info className="h-3 w-3 mr-1" />
                    詳細
                  </Button>
                </SqlInjectionDialog>
              </div>
              <ul className="list-disc list-inside ml-2">
                <li>SQLインジェクション攻撃が可能</li>
                <li>入力値の検証なし</li>
                <li>学習目的のみ使用</li>
              </ul>
            </div>
          ) : (
            <div className="text-blue-700">
              <div className="flex items-center justify-between">
                <p className="font-bold">✓ 安全モード</p>
                <SqlInjectionDialog>
                  <Button variant="outline" size="sm" className="h-6 px-2 text-xs">
                    <Info className="h-3 w-3 mr-1" />
                    詳細
                  </Button>
                </SqlInjectionDialog>
              </div>
              <ul className="list-disc list-inside ml-2">
                <li>入力値のサニタイズ実行</li>
                <li>プリペアドステートメント使用</li>
                <li>レート制限有効</li>
              </ul>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
