// 絶対厳守：編集前に必ずAI実装ルール(CLAUDE.md)を読む

"use client";

import { useEffect, useState } from "react";

interface TerminalUIProps {
  children: React.ReactNode;
  vulnerableMode?: boolean;
}

export function TerminalUI({ children, vulnerableMode = true }: TerminalUIProps) {
  const [matrixChars, setMatrixChars] = useState<
    Array<{ id: number; left: number; delay: number }>
  >([]);

  useEffect(() => {
    // マトリックス風の背景文字を生成
    const chars = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 10,
    }));
    setMatrixChars(chars);
  }, []);

  return (
    <div className={`min-h-screen font-mono relative overflow-hidden ${
      vulnerableMode 
        ? "bg-black text-green-500" 
        : "bg-gray-50 text-gray-800"
    }`}>
      {/* マトリックス風背景（脆弱モードのみ） */}
      {vulnerableMode && (
        <div className="matrix-rain">
          {matrixChars.map((char) => (
            <div
              key={char.id}
              className="absolute text-green-500 opacity-20 text-xs"
              style={{
                left: `${char.left}%`,
                animation: `matrix-rain ${10 + char.delay}s linear infinite`,
                animationDelay: `${char.delay}s`,
              }}
            >
              {Array.from({ length: 50 }, () =>
                String.fromCharCode(0x30a0 + Math.random() * 96),
              ).join("")}
            </div>
          ))}
        </div>
      )}

      {/* ヘッダー */}
      <div className={`border-b p-4 ${
        vulnerableMode 
          ? "border-green-500" 
          : "border-gray-200 bg-white shadow-sm"
      }`}>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
          <span className={`ml-4 ${
            vulnerableMode ? "text-green-500" : "text-gray-700"
          }`}>
            {vulnerableMode ? "SECURITY_LAB_TERMINAL v1.0" : "セキュリティ学習ラボ"}
          </span>
        </div>
      </div>

      {/* メインコンテンツ */}
      <div className="relative z-10 p-8">{children}</div>
    </div>
  );
}
