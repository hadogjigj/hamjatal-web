/* eslint-disable @next/next/no-img-element */
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type KakaoShareTemplateArgs = Record<string, string>;

type KakaoSdk = {
  isInitialized: () => boolean;
  init: (javascriptKey: string) => void;
  Share: {
    sendCustom: (params: {
      templateId: number;
      templateArgs: KakaoShareTemplateArgs;
    }) => void;
  };
};

declare global {
  interface Window {
    Kakao?: KakaoSdk;
  }
}

const KAKAO_JS_SDK_SRC = "https://t1.kakaocdn.net/kakao_js_sdk/2.7.5/kakao.min.js";

type Props = {
  javascriptKey: string;
  templateId: number;
  templateArgs: KakaoShareTemplateArgs;
  inviteUrl: string;
  clubName: string;
};

function loadKakaoSdk(): Promise<KakaoSdk> {
  if (window.Kakao) return Promise.resolve(window.Kakao);

  const existing = document.querySelector(`script[src="${KAKAO_JS_SDK_SRC}"]`);
  if (existing) {
    return new Promise((resolve, reject) => {
      const startedAt = Date.now();
      const timer = window.setInterval(() => {
        if (window.Kakao) {
          window.clearInterval(timer);
          resolve(window.Kakao);
          return;
        }
        if (Date.now() - startedAt > 5000) {
          window.clearInterval(timer);
          reject(new Error("Kakao SDK load timeout"));
        }
      }, 100);
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = KAKAO_JS_SDK_SRC;
    script.async = true;
    script.onload = () => {
      if (window.Kakao) resolve(window.Kakao);
      else reject(new Error("Kakao SDK is missing"));
    };
    script.onerror = () => reject(new Error("Kakao SDK load failed"));
    document.head.appendChild(script);
  });
}

export default function KakaoInviteShareClient({
  javascriptKey,
  templateId,
  templateArgs,
  inviteUrl,
  clubName,
}: Props) {
  const [status, setStatus] = useState<"ready" | "sharing" | "failed">("ready");
  const args = useMemo(() => templateArgs, [templateArgs]);

  const sendShare = useCallback(async () => {
    if (!javascriptKey || !Number.isSafeInteger(templateId) || templateId <= 0) {
      setStatus("failed");
      return;
    }

    setStatus("sharing");
    try {
      const kakao = await loadKakaoSdk();
      if (!kakao.isInitialized()) kakao.init(javascriptKey);
      kakao.Share.sendCustom({ templateId, templateArgs: args });
      setStatus("ready");
    } catch (error) {
      console.error("[KakaoInviteShare] sendCustom failed", error);
      setStatus("failed");
    }
  }, [args, javascriptKey, templateId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void sendShare();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [sendShare]);

  return (
    <main className="min-h-screen bg-[#f5f8f6] px-4 py-5 text-[#101828] sm:px-6">
      <section className="mx-auto flex min-h-[86vh] max-w-xl flex-col justify-center">
        <div className="overflow-hidden rounded-[34px] border border-[#dbe7df] bg-white shadow-[0_24px_70px_rgba(16,24,40,0.10)]">
          <header className="flex items-center gap-3 border-b border-[#edf1ef] px-6 py-5">
            <img className="h-10 w-10 object-contain" src="/invite-logo.png" alt="" />
            <span className="text-lg font-black tracking-[-0.02em] text-[#0b2340]">라이딩클럽 매니저</span>
          </header>

          <div className="px-6 py-8 text-center">
            <div className="mx-auto flex h-40 w-40 items-center justify-center rounded-full bg-[#eef6f1]">
              <img className="h-28 w-28 object-contain" src="/invite-logo.png" alt="" />
            </div>
            <p className="mt-8 text-sm font-black text-[#14743f]">카카오톡 초대 공유</p>
            <h1 className="mt-3 text-[32px] font-black leading-tight tracking-[-0.05em]">
              {clubName} 초대장을 공유합니다
            </h1>
            <p className="mt-4 text-base leading-7 text-[#566070]">
              카카오톡 공유창이 열리지 않으면 아래 버튼을 다시 눌러주세요.
            </p>

            <button
              className="mt-8 w-full rounded-[20px] bg-[#087a3f] px-5 py-4 text-lg font-black text-white shadow-[0_18px_30px_rgba(8,122,63,0.25)] disabled:bg-[#cfd8d2]"
              disabled={status === "sharing"}
              onClick={sendShare}
              type="button"
            >
              {status === "sharing" ? "공유창 여는 중" : "카카오톡으로 초대장 보내기"}
            </button>

            <a
              className="mt-3 block rounded-[18px] border border-[#d8e5de] bg-[#f8fbf9] px-4 py-3 text-center text-sm font-bold text-[#566070]"
              href={inviteUrl}
            >
              초대 페이지 보기
            </a>

            {status === "failed" ? (
              <p className="mt-5 rounded-[18px] border border-[#f3d1d1] bg-[#fff7f7] px-4 py-4 text-sm font-semibold leading-6 text-[#b42318]">
                카카오 공유 설정을 확인해야 합니다. JavaScript 키, 템플릿 ID, 도메인 등록 상태를 점검해 주세요.
              </p>
            ) : null}
          </div>
        </div>
      </section>
    </main>
  );
}
