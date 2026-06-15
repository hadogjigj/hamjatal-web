/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import {
  appStoreUrl,
  getClubHeroImageUrl,
  getClubName,
  getDeepLinkUrl,
  getIntro,
  getInviteUrl,
  getJoinMethodLabel,
  getPlatformStoreUrl,
  getPublicImageUrl,
  googlePlayUrl,
  lookupInvite,
} from "@/lib/invite-lookup";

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
      title: "유효하지 않은 초대 링크입니다.",
      description: "라이딩클럽 매니저 초대 링크를 다시 확인해 주세요.",
      robots: { index: false, follow: false },
    };
  }

  const clubName = getClubName(lookup.club);
  const description = getIntro(lookup.club, lookup.invite).slice(0, 120);
  const imageUrl = getPublicImageUrl(lookup.club);
  const inviteUrl = getInviteUrl(token);

  return {
    title: `${clubName} 초대장`,
    description,
    alternates: { canonical: inviteUrl },
    openGraph: {
      type: "website",
      siteName: "라이딩클럽 매니저",
      title: `${clubName} 클럽 초대장`,
      description,
      url: inviteUrl,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: `${clubName} 초대장`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${clubName} 클럽 초대장`,
      description,
      images: [imageUrl],
    },
  };
}

function ExpiredInvitePage() {
  return (
    <main className="min-h-screen bg-[#f5f8f6] px-5 py-8 text-[#101828]">
      <section className="mx-auto flex min-h-[72vh] max-w-xl flex-col justify-center">
        <div className="rounded-[30px] border border-[#dce7df] bg-white p-7 shadow-[0_20px_60px_rgba(16,24,40,0.08)]">
          <div className="flex items-center gap-3">
            <img className="h-11 w-11 rounded-2xl" src="/invite-logo.png" alt="" />
            <p className="text-sm font-bold text-[#14743f]">라이딩클럽 매니저</p>
          </div>
          <h1 className="mt-8 text-3xl font-black leading-tight tracking-[-0.04em]">
            만료된 초대 링크입니다.
          </h1>
          <p className="mt-4 text-base leading-7 text-[#566070]">
            초대 링크가 만료되었거나 사용 가능한 횟수를 초과했습니다. 클럽 운영자에게
            새로운 초대 링크를 요청해 주세요.
          </p>
          <Link className="mt-8 block rounded-2xl bg-[#087a3f] px-5 py-4 text-center text-base font-black text-white" href="/">
            처음 화면으로 이동
          </Link>
        </div>
      </section>
    </main>
  );
}

function UnavailableInvitePage() {
  return (
    <main className="min-h-screen bg-[#f5f8f6] px-5 py-8 text-[#101828]">
      <section className="mx-auto flex min-h-[72vh] max-w-xl flex-col justify-center">
        <div className="rounded-[30px] border border-[#dce7df] bg-white p-7 shadow-[0_20px_60px_rgba(16,24,40,0.08)]">
          <div className="flex items-center gap-3">
            <img className="h-11 w-11 rounded-2xl" src="/invite-logo.png" alt="" />
            <p className="text-sm font-bold text-[#14743f]">라이딩클럽 매니저</p>
          </div>
          <h1 className="mt-8 text-3xl font-black leading-tight tracking-[-0.04em]">
            초대 정보를 확인할 수 없습니다.
          </h1>
          <p className="mt-4 text-base leading-7 text-[#566070]">
            운영 사이트의 Supabase 환경변수가 설정되어 있는지 확인해 주세요.
          </p>
        </div>
      </section>
    </main>
  );
}

export default async function InvitePage({ params }: PageProps) {
  const { token } = await params;
  const lookup = await lookupInvite(token);

  if (lookup.status === "expired") return <ExpiredInvitePage />;
  if (lookup.status === "unavailable") return <UnavailableInvitePage />;
  if (lookup.status !== "valid") return <UnavailableInvitePage />;

  const requestHeaders = await headers();
  const userAgent = requestHeaders.get("user-agent") ?? "";
  const platformStoreUrl = getPlatformStoreUrl(userAgent);
  const clubName = getClubName(lookup.club);
  const intro = getIntro(lookup.club, lookup.invite);
  const heroImageUrl = getClubHeroImageUrl(lookup.club);
  const deepLink = getDeepLinkUrl(token);

  return (
    <main className="min-h-screen bg-[#f5f8f6] px-4 py-5 text-[#101828] sm:px-6">
      <section className="mx-auto max-w-xl overflow-hidden rounded-[34px] border border-[#dbe7df] bg-white shadow-[0_24px_70px_rgba(16,24,40,0.10)]">
        <header className="flex items-center gap-3 border-b border-[#edf1ef] px-6 py-5">
          <img className="h-10 w-10 object-contain" src="/invite-logo.png" alt="" />
          <span className="text-lg font-black tracking-[-0.02em] text-[#0b2340]">라이딩클럽 매니저</span>
        </header>

        <div className="px-6 pb-7 pt-7 text-center">
          <div className="mx-auto flex h-48 w-48 items-center justify-center overflow-hidden rounded-full bg-[#eef6f1] shadow-inner">
            <img className="h-full w-full object-cover" src={heroImageUrl} alt="" />
          </div>

          <p className="mt-8 text-sm font-black text-[#14743f]">공식 클럽 초대장</p>
          <h1 className="mt-3 text-[38px] font-black leading-[1.15] tracking-[-0.05em] text-[#101828]">
            {clubName}
          </h1>
          <p className="mt-2 text-[30px] font-black leading-[1.18] tracking-[-0.05em] text-[#14743f]">
            클럽에 초대합니다
          </p>

          <article className="mt-7 flex items-center gap-4 rounded-[26px] border border-[#e1e8e3] bg-white p-4 text-left shadow-[0_16px_35px_rgba(16,24,40,0.08)]">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#eef6f1]">
              <img className="h-full w-full object-cover" src={heroImageUrl} alt="" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-xl font-black tracking-[-0.03em] text-[#101828]">{clubName}</h2>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm font-bold">
                {lookup.club?.region ? (
                  <span className="rounded-full bg-[#eaf7ef] px-3 py-1 text-[#14743f]">{lookup.club.region}</span>
                ) : null}
                <span className="rounded-full bg-[#edf4ff] px-3 py-1 text-[#1d5fbf]">{getJoinMethodLabel(lookup.club)}</span>
              </div>
              <p className="mt-3 text-sm leading-6 text-[#566070]">{intro}</p>
            </div>
          </article>

          <div className="mt-7 grid gap-3">
            <a
              className="rounded-[20px] bg-[#087a3f] px-5 py-4 text-center text-lg font-black text-white shadow-[0_18px_30px_rgba(8,122,63,0.25)]"
              href={deepLink}
            >
              앱에서 열기
            </a>
            <div className="grid grid-cols-2 gap-3">
              <a
                className="rounded-[18px] border border-[#0b7a44] bg-white px-3 py-4 text-center text-base font-black text-[#101828]"
                href={appStoreUrl}
                rel="noreferrer"
                target="_blank"
              >
                App Store
              </a>
              <a
                className="rounded-[18px] border border-[#0b7a44] bg-white px-3 py-4 text-center text-base font-black text-[#101828]"
                href={googlePlayUrl}
                rel="noreferrer"
                target="_blank"
              >
                Google Play
              </a>
            </div>
            <a
              className="rounded-[18px] border border-[#d8e5de] bg-[#f8fbf9] px-4 py-3 text-center text-sm font-bold text-[#566070]"
              href={platformStoreUrl}
              rel="noreferrer"
              target="_blank"
            >
              내 기기에 맞는 스토어로 이동
            </a>
          </div>

          <p className="mt-5 rounded-[18px] border border-[#dce9e0] bg-[#f8fbf9] px-4 py-4 text-sm font-semibold leading-6 text-[#485465]">
            앱이 없으면 설치 후 이 초대 링크를 다시 열어주세요. 앱이 설치되어 있으면 바로 클럽 가입 화면으로 이동합니다.
          </p>
        </div>
      </section>
    </main>
  );
}
