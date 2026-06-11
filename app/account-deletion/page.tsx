export default function AccountDeletionPage() {
  return (
    <main className="min-h-screen bg-white px-6 py-12 text-gray-900">
      <article className="mx-auto max-w-3xl leading-8">
        <h1 className="text-3xl font-bold">계정 삭제 안내</h1>

        <p className="mt-6">
          라이딩클럽 매니저(함자탈) 사용자는 언제든지 계정 삭제를 요청할 수
          있습니다.
        </p>

        <h2 className="mt-8 text-xl font-semibold">1. 앱에서 계정 삭제</h2>
        <p className="mt-2">
          앱에 로그인한 뒤 프로필 또는 설정 화면에서 계정 삭제 메뉴를 통해
          계정 삭제를 요청할 수 있습니다.
        </p>

        <h2 className="mt-8 text-xl font-semibold">2. 이메일로 삭제 요청</h2>
        <p className="mt-2">
          앱에서 계정 삭제가 어려운 경우, 가입한 이메일 주소와 함께 계정 삭제
          요청을 운영자에게 전달해 주세요.
        </p>

        <h2 className="mt-8 text-xl font-semibold">3. 삭제되는 데이터</h2>
        <p className="mt-2">
          계정 정보, 프로필 정보, 클럽 가입 정보, 알림 설정 등 사용자 식별에
          필요한 정보가 삭제됩니다.
        </p>

        <h2 className="mt-8 text-xl font-semibold">4. 일부 보관될 수 있는 데이터</h2>
        <p className="mt-2">
          클럽 운영 기록, 공지 댓글, 회비 장부 등 공동 운영 기록에 해당하는
          데이터는 서비스 운영 및 분쟁 방지를 위해 필요한 범위에서 보관되거나
          작성자 정보가 비식별 처리될 수 있습니다.
        </p>

        <p className="mt-10 text-sm text-gray-500">시행일: 2026년 6월 11일</p>
      </article>
    </main>
  );
}