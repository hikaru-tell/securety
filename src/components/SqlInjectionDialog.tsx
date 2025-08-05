// 絶対厳守：編集前に必ずAI実装ルール(CLAUDE.md)を読む

"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Info, AlertTriangle, Shield, Database } from "lucide-react";

interface SqlInjectionDialogProps {
  children?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function SqlInjectionDialog({ children, open, onOpenChange }: SqlInjectionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {children && (
        <DialogTrigger asChild>
          {children}
        </DialogTrigger>
      )}
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto bg-white text-black border border-gray-300">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-5 w-5" />
            SQLインジェクション攻撃
          </DialogTitle>
          <DialogDescription>
            データベースクエリに悪意のあるコードを挿入する攻撃手法
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* 攻撃の仕組み */}
          <div className="space-y-3">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-orange-600">
              <Database className="h-4 w-4" />
              攻撃の仕組み
            </h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <span className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0"></span>
                <span>入力値がそのままSQLクエリに組み込まれる</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0"></span>
                <span><code className="bg-gray-200 px-1 rounded text-black">&apos; OR &apos;1&apos;=&apos;1</code> により、WHERE句が常に真になる</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0"></span>
                <span>認証をバイパスしてログイン可能</span>
              </li>
            </ul>
          </div>

          {/* なぜ危険なのか */}
          <div className="space-y-3">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-red-600">
              <AlertTriangle className="h-4 w-4" />
              なぜ危険なのか
            </h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <span className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></span>
                <span>データベースの全データにアクセス可能</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></span>
                <span>データの改ざん・削除が可能</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></span>
                <span>管理者権限の奪取</span>
              </li>
            </ul>
          </div>

          {/* 防御方法 */}
          <div className="space-y-3">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-green-600">
              <Shield className="h-4 w-4" />
              防御方法
            </h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></span>
                <span>プリペアドステートメントの使用</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></span>
                <span>入力値のエスケープ処理</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></span>
                <span>ホワイトリスト方式での入力検証</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></span>
                <span>最小権限の原則でDBユーザーを設定</span>
              </li>
            </ul>
          </div>

          {/* 実例 */}
          <div className="space-y-3">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-blue-600">
              <Info className="h-4 w-4" />
              攻撃例
            </h3>
            <div className="bg-gray-100 p-4 rounded-lg border">
              <p className="text-sm font-medium mb-2 text-black">脆弱なクエリ:</p>
              <code className="block bg-red-100 p-2 rounded text-sm text-red-900 border">
                SELECT * FROM users WHERE username = &apos;{`{username}`}&apos; AND password = &apos;{`{password}`}&apos;
              </code>
              <p className="text-sm font-medium mt-3 mb-2 text-black">攻撃入力:</p>
              <code className="block bg-orange-100 p-2 rounded text-sm text-orange-900 border">
                username: admin&apos; OR &apos;1&apos;=&apos;1&apos; --<br/>
                password: (任意)
              </code>
              <p className="text-sm font-medium mt-3 mb-2 text-black">結果のクエリ:</p>
              <code className="block bg-red-100 p-2 rounded text-sm text-red-900 border">
                SELECT * FROM users WHERE username = &apos;admin&apos; OR &apos;1&apos;=&apos;1&apos; -- AND password = &apos;...&apos;
              </code>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}