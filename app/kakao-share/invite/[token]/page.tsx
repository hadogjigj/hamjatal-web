/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import {
  getClubName,
  getIntro,
  getInviteUrl,
  getPublicImageUrl,
  kakaoJavascriptKey,
  kakaoShareTemplateId,
  lookupInvite,
} from "@/lib/invite-lookup";
import KakaoInviteShareClient from "./KakaoInviteShareClient";

type PageProps = {
  params: Promise<{
    token: string;
  }>;
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { token } = await params;
  const lookup = await lookupInvite(token);

  if (lookup.status !== "valid") {
    return {
      title: "카카오 초대 공유",
      robots: { index: false, follow: false },
    };
  }

  const clubName = getClubName(lookup.club);
  const description = getIntro(lookup.club, lookup.invite).slice(0, 120);
  const imageUrl = getPublicImageUrl(lookup.club);

  return {
    title: `${clubName} 초대 공유`,
    description,
    robots: { index: false, follow: false },
    openGraph: {
      type: "website",
      siteName: "라이딩클럽 매니저",
      title: `${clubName} 클럽 초대장`,
      description,
      images: [{ url: imageUrl, width: 1200, height: 630, alt: `${clubName} 초대장` }],
    },
  };
}

function InvalidPage() {
  return (
    <main className="min-h-screen bg-[#f5f8f6] px-5 py-8 text-[#101828]">
      <section className="mx-auto flex min-h-[72vh] max-w-xl flex-col justify-center">
        <div className="rounded-[30px] border border-[#dce7df] bg-white p-7 shadow-[0_20px_60px_rgba(16,24,40,0.08)]">
          <div className="flex items-center gap-3">
            <img className="h-11 w-11 rounded-2xl" src="/invite-logo.png" alt="" />
            <p className="text-sm font-bold text-[#14743f]">라이딩클럽 매니저</p>
          </div>
          <h1 className="mt-8 text-3xl font-black leading-tight tracking-[-0.04em]">
            유효하지 않은 초대 링크입니다.
          </h1>
          <p className="mt-4 text-base leading-7 text-[#566070]">
            링크가 잘못되었거나 삭제되었습니다. 받은 초대 링크를 다시 확인해 주세요.
          </p>
        </div>
      </section>
    </main>
  );
}

export default async function KakaoInviteSharePage({ params }: PageProps) {
  const { token } = await params;
  const lookup = await lookupInvite(token);
  if (lookup.status !== "valid") return <InvalidPage />;

  const clubName = getClubName(lookup.club);
  const inviteUrl = getInviteUrl(token);
  const templateArgs = {
    CLUB_NAME: clubName,
    CLUB_DESCRIPTION: getIntro(lookup.club, lookup.invite).slice(0, 180),
    CLUB_LOGO: getPublicImageUrl(lookup.club),
    INVITE_URL: inviteUrl,
  };

  return (
    <KakaoInviteShareClient
      clubName={clubName}
      inviteUrl={inviteUrl}
      javascriptKey={kakaoJavascriptKey}
      templateArgs={templateArgs}
      templateId={kakaoShareTemplateId}
    />
  );
}
