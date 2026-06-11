export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-white px-6 py-12 text-gray-900">
      <article className="mx-auto max-w-3xl leading-8">
        <h1 className="text-3xl font-bold">개인정보처리방침</h1>

        <p className="mt-6">
          라이딩클럽 매니저(함자탈)는 자전거 클럽 운영과 라이딩 일정 관리를
          지원하기 위해 필요한 최소한의 개인정보를 수집하고 이용합니다.
        </p>

        <h2 className="mt-8 text-xl font-semibold">1. 수집하는 개인정보</h2>
        <p className="mt-2">
          이메일 주소, 이름 또는 닉네임, 프로필 사진, 클럽 가입 정보,
          라이딩 일정 참여 정보, 게시글 및 댓글 정보, 갤러리 사진,
          푸시 알림 토큰, OAuth 로그인 식별 정보를 수집할 수 있습니다.
        </p>

        <h2 className="mt-8 text-xl font-semibold">2. 개인정보 이용 목적</h2>
        <p className="mt-2">
          회원 식별, 클럽 운영, 라이딩 일정 관리, 공지 전달, 댓글 및 사진
          공유, 알림 발송, 서비스 안정성 개선을 위해 개인정보를 이용합니다.
        </p>

        <h2 className="mt-8 text-xl font-semibold">3. 개인정보 보관 및 삭제</h2>
        <p className="mt-2">
          회원 탈퇴 또는 계정 삭제 요청 시 관련 법령에 따라 보관이 필요한
          정보를 제외하고 개인정보를 삭제하거나 비식별 처리합니다.
        </p>

        <h2 className="mt-8 text-xl font-semibold">4. 제3자 제공</h2>
        <p className="mt-2">
          법령에 따른 경우를 제외하고 사용자의 개인정보를 외부에 판매하거나
          임의로 제공하지 않습니다.
        </p>

        <h2 className="mt-8 text-xl font-semibold">5. 문의</h2>
        <p className="mt-2">
          개인정보 관련 문의는 서비스 운영자에게 연락해 주시기 바랍니다.
        </p>

        <p className="mt-10 text-sm text-gray-500">시행일: 2026년 6월 11일</p>
      </article>
    </main>
  );
}