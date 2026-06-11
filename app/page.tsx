export default function HomePage() {
  return (
    <main className="min-h-screen bg-white px-6 py-12 text-gray-900">
      <section className="mx-auto max-w-3xl">
        <p className="text-sm font-semibold text-green-700">함께 자전거 탈까요!</p>

        <h1 className="mt-3 text-4xl font-bold">라이딩클럽 매니저</h1>

        <p className="mt-5 text-lg leading-8 text-gray-700">
          라이딩클럽 매니저는 자전거 동호회와 라이딩 모임을 운영하기 위한
          모바일 앱입니다. 클럽 운영자는 회원 관리, 가입 승인, 공지사항,
          라이딩 일정, 갤러리, 채팅, 회비 장부, 공동구매 정보를 한곳에서
          관리할 수 있습니다.
        </p>

        <div className="mt-10 rounded-2xl bg-green-50 p-6">
          <h2 className="text-xl font-semibold">주요 기능</h2>
          <ul className="mt-4 space-y-2 text-gray-700">
            <li>• 클럽 생성 및 가입 신청</li>
            <li>• 회원 직책, 권한, 가입 승인 관리</li>
            <li>• 라이딩 일정 등록 및 참가 관리</li>
            <li>• 공지사항 및 댓글 관리</li>
            <li>• 사진 갤러리와 활동 공유</li>
            <li>• 회비 납부 현황 및 장부 관리</li>
          </ul>
        </div>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <a
            className="rounded-xl bg-green-700 px-5 py-3 text-center font-semibold text-white"
            href="/privacy"
          >
            개인정보처리방침
          </a>
          <a
            className="rounded-xl border border-green-700 px-5 py-3 text-center font-semibold text-green-700"
            href="/account-deletion"
          >
            계정 삭제 안내
          </a>
        </div>
      </section>
    </main>
  );
}