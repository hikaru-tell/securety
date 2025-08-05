// 絶対厳守：編集前に必ずAI実装ルール(CLAUDE.md)を読む

"use client";

import { useMutation, useQuery } from "convex/react";
import { AlertCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { ChatBot } from "@/components/ChatBot";
import { ExplanationPanel } from "@/components/ExplanationPanel";
import { LoginForm } from "@/components/LoginForm";
import { LogViewer } from "@/components/LogViewer";
import { ModeToggle } from "@/components/ModeToggle";
import { TerminalUI } from "@/components/TerminalUI";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { api } from "../../convex/_generated/api";

export default function Home() {
  const [vulnerableMode, setVulnerableMode] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [currentAttack, setCurrentAttack] = useState<"sql_injection" | "brute_force" | null>(null);
  const [showAccessGranted, setShowAccessGranted] = useState(false);

  const seedUsers = useMutation(api.setup.seedUsers);
  const clearLogs = useMutation(api.auth.clearLoginAttempts);
  const users = useQuery(api.setup.getAllUsers);

  // 初期データのセットアップ
  useEffect(() => {
    seedUsers();
  }, [seedUsers]);

  const handleLoginSuccess = () => {
    setShowAccessGranted(true);
    setTimeout(() => setShowAccessGranted(false), 3000);
  };

  const handleSqlInjectionDetected = () => {
    setCurrentAttack("sql_injection");
    setShowExplanation(true);
  };


  const handleClearLogs = async () => {
    await clearLogs();
  };

  return (
    <TerminalUI vulnerableMode={vulnerableMode}>
      <div className="max-w-7xl mx-auto space-y-8">
        {/* ヘッダー */}
        <div className="text-center space-y-2">
          <h1 className={`text-4xl font-bold typing-effect ${
            vulnerableMode ? "text-green-500" : "text-gray-800"
          }`}>
            SECURITY LEARNING LAB
          </h1>
          <p className={vulnerableMode ? "text-green-400" : "text-gray-600"}>
            SQLインジェクション攻撃を体験して学ぶ
          </p>
        </div>

        {/* アクセス許可エフェクト */}
        {showAccessGranted && (
          <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
            <div className="text-9xl font-bold text-green-500 access-granted">ACCESS GRANTED</div>
          </div>
        )}

        {/* ログインフォーム */}
        <div className="max-w-4xl mx-auto">
          <LoginForm
            vulnerableMode={vulnerableMode}
            onSuccess={handleLoginSuccess}
            onSqlInjectionDetected={handleSqlInjectionDetected}
          />
        </div>

        {/* デモユーザー情報 */}
        {users && users.length > 0 && (
          <div className="max-w-4xl mx-auto">
            <Alert className={vulnerableMode ? "border-green-500 bg-black/50" : "border-blue-200 bg-blue-50 shadow-lg"}>
              <AlertCircle className={vulnerableMode ? "h-4 w-4 text-green-500" : "h-4 w-4 text-blue-600"} />
              <AlertTitle className={vulnerableMode ? "text-green-500" : "text-blue-800"}>デモユーザー情報</AlertTitle>
              <AlertDescription className={vulnerableMode ? "text-green-400" : "text-blue-700"}>
                <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                  {users.map((user) => (
                    <div key={user._id} className={vulnerableMode ? "font-mono" : ""}>
                      ユーザー: {user.username} / パスワード: {user.password}
                    </div>
                  ))}
                </div>
              </AlertDescription>
            </Alert>
          </div>
        )}

        {/* メインコンテンツ */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* 左側：操作パネル */}
          <div className="space-y-6">
            <ModeToggle
              vulnerableMode={vulnerableMode}
              onToggle={() => setVulnerableMode(!vulnerableMode)}
            />
          </div>

          {/* 右側：ログと解説 */}
          <div className="space-y-6">
            <LogViewer vulnerableMode={vulnerableMode} />
            <ExplanationPanel attackType={currentAttack} isVisible={showExplanation} />
            <div className="flex gap-2">
              <Button 
                onClick={handleClearLogs} 
                variant="outline" 
                className={`flex-1 ${vulnerableMode 
                  ? "border-green-500 text-green-400 hover:bg-green-900" 
                  : "bg-white border-blue-500 text-blue-600 hover:bg-blue-600 hover:text-white"
                }`}
              >
                ログをクリア
              </Button>
              {showExplanation && (
                <Button
                  onClick={() => setShowExplanation(false)}
                  variant="outline"
                  className={`flex-1 ${vulnerableMode 
                    ? "border-green-500 text-green-400 hover:bg-green-900" 
                    : "bg-white border-blue-500 text-blue-600 hover:bg-blue-600 hover:text-white"
                  }`}
                >
                  解説を閉じる
                </Button>
              )}
            </div>
          </div>
        </div>
        
        {/* チャットボット */}
        <ChatBot 
          vulnerableMode={vulnerableMode} 
          onModeToggle={() => setVulnerableMode(!vulnerableMode)} 
        />
      </div>
    </TerminalUI>
  );
}
