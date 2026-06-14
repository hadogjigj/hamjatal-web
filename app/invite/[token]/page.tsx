import { headers } from "next/headers";
import Link from "next/link";

type PageProps = {
  params: Promise<{
    token: string;
  }>;
};

type InviteRow = {
  id?: string;
  club_id?: string;
  code?: string;
  invite_token?: string;
  expires_at?: string | null;
  max_uses?: number | null;
  use_count?: number | null;
  used_count?: number | null;
  is_active?: boolean | null;
  note?: string | null;
};

type ClubRow = {
  id: string;
  name?: string | null;
  description?: string | null;
  region?: string | null;
};

type InviteLookupResult =
  | {
      status: "valid";
      invite: InviteRow;
      club: ClubRow | null;
    }
  | {
      status: "expired" | "unavailable";
    };

const supabaseUrl = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ??
  process.env.SUPABASE_ANON_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  "";

const appStoreUrl =
  process.env.NEXT_PUBLIC_APP_STORE_URL ??
  "https://apps.apple.com/kr/search?term=%EB%9D%BC%EC%9D%B4%EB%94%A9%ED%81%B4%EB%9F%BD%20%EB%A7%A4%EB%8B%88%EC%A0%80";

const googlePlayUrl =
  process.env.NEXT_PUBLIC_GOOGLE_PLAY_URL ??
  "https://play.google.com/store/search?q=%EB%9D%BC%EC%9D%B4%EB%94%A9%ED%81%B4%EB%9F%BD%20%EB%A7%A4%EB%8B%88%EC%A0%80&c=apps";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function buildSupabaseUrl(path: string) {
  return new URL(path, supabaseUrl);
}

function getSupabaseHeaders() {
  return {
    apikey: supabaseKey,
    Authorization: `Bearer ${supabaseKey}`,
    "Content-Type": "application/json",
  };
}

async function fetchRows<T>(url: URL): Promise<T[]> {
  const response = await fetch(url, {
    cache: "no-store",
    headers: getSupabaseHeaders(),
  });

  if (!response.ok) {
    return [];
  }

  return (await response.json()) as T[];
}

async function fetchInviteByColumn(token: string, column: "code" | "invite_token") {
  const url = buildSupabaseUrl("/rest/v1/club_invites");
  url.searchParams.set(column, `eq.${token}`);
  url.searchParams.set("select", "*");
  url.searchParams.set("limit", "1");

  const rows = await fetchRows<InviteRow>(url);
  return rows[0] ?? null;
}

async function fetchInvite(token: string) {
  return (await fetchInviteByColumn(token, "code")) ?? (await fetchInviteByColumn(token, "invite_token"));
}

async function fetchClub(clubId: string) {
  const url = buildSupabaseUrl("/rest/v1/clubs");
  url.searchParams.set("id", `eq.${clubId}`);
  url.searchParams.set("select", "id,name,description,region");
  url.searchParams.set("limit", "1");

  const rows = await fetchRows<ClubRow>(url);
  return rows[0] ?? null;
}

function isExpired(invite: InviteRow) {
  if (invite.is_active === false) {
    return true;
  }

  const expiresAt = invite.expires_at ? Date.parse(invite.expires_at) : null;
  if (expiresAt && expiresAt < Date.now()) {
    return true;
  }

  const maxUses = invite.max_uses ?? null;
  const useCount = invite.use_count ?? invite.used_count ?? 0;

  return typeof maxUses === "number" && maxUses > 0 && useCount >= maxUses;
}

async function lookupInvite(token: string): Promise<InviteLookupResult> {
  if (!supabaseUrl || !supabaseKey) {
    return { status: "unavailable" };
  }

  const invite = await fetchInvite(token);

  if (!invite || isExpired(invite) || !invite.club_id) {
    return { status: "expired" };
  }

  return {
    status: "valid",
    invite,
    club: await fetchClub(invite.club_id),
  };
}

function getPlatformStoreUrl(userAgent: string) {
  if (/iphone|ipad|ipod/i.test(userAgent)) {
    return appStoreUrl;
  }

  if (/android/i.test(userAgent)) {
    return googlePlayUrl;
  }

  return googlePlayUrl;
}

function ExpiredInvitePage() {
  return (
    <main className="min-h-screen bg-[#f7faf8] px-5 py-10 text-[#132033]">
      <section className="mx-auto flex min-h-[70vh] max-w-xl flex-col justify-center">
        <div className="rounded-3xl border border-[#dfe8e2] bg-white p-8 shadow-[0_18px_50px_rgba(19,32,51,0.08)]">
          <p className="text-sm font-semibold text-[#2f7d4d]">라이딩클럽 매니저</p>
          <h1 className="mt-4 text-3xl font-bold tracking-[-0.02em]">만료된 초대 링크입니다.</h1>
          <p className="mt-4 text-base leading-7 text-[#5b6675]">
            초대 링크가 만료되었거나 사용 가능한 횟수를 초과했습니다. 클럽 운영자에게
            새로운 초대 링크를 요청해 주세요.
          </p>
          <Link
            className="mt-8 block rounded-2xl bg-[#1f7a4d] px-5 py-4 text-center text-base font-bold text-white"
            href="/"
          >
            처음 화면으로 이동
          </Link>
        </div>
      </section>
    </main>
  );
}

function UnavailableInvitePage() {
  return (
    <main className="min-h-screen bg-[#f7faf8] px-5 py-10 text-[#132033]">
      <section className="mx-auto flex min-h-[70vh] max-w-xl flex-col justify-center">
        <div className="rounded-3xl border border-[#dfe8e2] bg-white p-8 shadow-[0_18px_50px_rgba(19,32,51,0.08)]">
          <p className="text-sm font-semibold text-[#2f7d4d]">라이딩클럽 매니저</p>
          <h1 className="mt-4 text-3xl font-bold tracking-[-0.02em]">초대 정보를 확인할 수 없습니다.</h1>
          <p className="mt-4 text-base leading-7 text-[#5b6675]">
            운영 사이트의 Supabase 환경변수가 설정되어 있는지 확인해 주세요.
          </p>
        </div>
      </section>
    </main>
  );
}

function getIntro(club: ClubRow | null, invite: InviteRow) {
  return (
    club?.description?.trim() ||
    invite.note?.trim() ||
    "초대받은 클럽에 가입하면 공지, 라이딩 일정, 채팅, 회비 정보를 앱에서 함께 확인할 수 있습니다."
  );
}

export default async function InvitePage({ params }: PageProps) {
  const { token } = await params;
  const lookup = await lookupInvite(token);

  if (lookup.status === "expired") {
    return <ExpiredInvitePage />;
  }

  if (lookup.status === "unavailable") {
    return <UnavailableInvitePage />;
  }

  if (lookup.status !== "valid") {
    return <UnavailableInvitePage />;
  }

  const { club, invite } = lookup;
  const requestHeaders = await headers();
  const userAgent = requestHeaders.get("user-agent") ?? "";
  const platformStoreUrl = getPlatformStoreUrl(userAgent);
  const deepLink = `hamjatal://invite/${encodeURIComponent(token)}`;
  const clubName = club?.name?.trim() || "초대받은 클럽";
  const intro = getIntro(club, invite);

  return (
    <main className="min-h-screen bg-[#f7faf8] px-5 py-8 text-[#132033]">
      <section className="mx-auto max-w-xl">
        <div className="rounded-[2rem] border border-[#dfe8e2] bg-white p-6 shadow-[0_18px_50px_rgba(19,32,51,0.08)]">
          <p className="text-sm font-semibold text-[#2f7d4d]">클럽 초대장</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-[-0.03em]">{clubName}</h1>
          {club?.region ? (
            <p className="mt-2 inline-flex rounded-full bg-[#edf7f0] px-3 py-1 text-sm font-semibold text-[#2f7d4d]">
              {club.region}
            </p>
          ) : null}

          <p className="mt-6 whitespace-pre-line text-base leading-7 text-[#4b5565]">{intro}</p>

          <div className="mt-8 grid gap-3">
            <a
              className="rounded-2xl bg-[#1f7a4d] px-5 py-4 text-center text-base font-bold text-white shadow-[0_12px_24px_rgba(31,122,77,0.22)]"
              href={deepLink}
            >
              앱 열기
            </a>
            <a
              className="rounded-2xl border border-[#1f7a4d] bg-white px-5 py-4 text-center text-base font-bold text-[#1f7a4d]"
              href={platformStoreUrl}
              rel="noreferrer"
              target="_blank"
            >
              앱 설치하기
            </a>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <a
              className="rounded-2xl bg-[#f0f5f2] px-4 py-3 text-center text-sm font-semibold text-[#253244]"
              href={appStoreUrl}
              rel="noreferrer"
              target="_blank"
            >
              App Store
            </a>
            <a
              className="rounded-2xl bg-[#f0f5f2] px-4 py-3 text-center text-sm font-semibold text-[#253244]"
              href={googlePlayUrl}
              rel="noreferrer"
              target="_blank"
            >
              Google Play
            </a>
          </div>
        </div>

        <p className="mx-auto mt-6 max-w-md text-center text-sm leading-6 text-[#6b7480]">
          앱이 설치되어 있으면 앱 열기를 선택하세요. 설치되어 있지 않으면 사용하는
          기기에 맞는 스토어에서 라이딩클럽 매니저를 설치한 뒤 다시 초대 링크를 열면
          됩니다.
        </p>
      </section>
    </main>
  );
}
