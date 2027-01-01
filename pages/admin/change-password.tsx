import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from "firebase/auth";
import { useUser } from "../../context/UserContext";

const ADMIN_EMAIL = "admin@rhythm.com";
const MIN_LENGTH = 10;

const getErrorMessage = (error: unknown): string => {
  const code = (error as { code?: string } | null)?.code;
  switch (code) {
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "현재 비밀번호가 맞지 않아요.";
    case "auth/weak-password":
    case "auth/password-does-not-meet-requirements":
      return "더 길고 복잡한 비밀번호를 입력해주세요.";
    case "auth/too-many-requests":
      return "시도가 너무 많았어요. 잠시 후 다시 해주세요.";
    case "auth/network-request-failed":
      return "인터넷 연결을 확인해주세요.";
    default:
      return "비밀번호를 바꾸지 못했어요. 다시 시도해주세요.";
  }
};

export default function ChangePasswordPage() {
  const { user, loading } = useUser();
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const isAdmin = user?.email === ADMIN_EMAIL;

  useEffect(() => {
    if (!loading && !isAdmin) router.replace("/login");
  }, [loading, isAdmin, router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user?.email) return;
    setError("");

    if (newPassword.length < MIN_LENGTH) {
      setError(`새 비밀번호는 ${MIN_LENGTH}자 이상이어야 해요.`);
      return;
    }
    if (newPassword === currentPassword) {
      setError("현재 비밀번호와 다른 비밀번호를 입력해주세요.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("새 비밀번호가 서로 달라요.");
      return;
    }

    setSaving(true);
    try {
      await reauthenticateWithCredential(
        user,
        EmailAuthProvider.credential(user.email, currentPassword)
      );
      await updatePassword(user, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setDone(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !isAdmin) {
    return <div className="p-4">로딩 중...</div>;
  }

  const inputType = showPasswords ? "text" : "password";
  const inputClass =
    "mt-1 w-full rounded-lg border border-gray-300 px-4 py-3 text-base focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500";

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 px-4 py-10">
      <div className="mx-auto max-w-md rounded-lg bg-white p-6 shadow-lg">
        <h1 className="text-2xl font-bold text-gray-900">관리자 비밀번호 변경</h1>

        {done ? (
          <div className="mt-6" role="status">
            <p className="text-base text-gray-700">
              비밀번호가 바뀌었어요. 다음 로그인부터 새 비밀번호를 사용하세요.
            </p>
            <Link
              href="/admin"
              className="mt-6 block rounded-lg bg-purple-600 py-3 text-center font-medium text-white hover:bg-purple-700"
            >
              관리자 화면으로
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <input type="email" value={ADMIN_EMAIL} autoComplete="username" readOnly hidden />
            <label className="block text-sm font-medium text-gray-700">
              현재 비밀번호
              <input
                type={inputType}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
                required
                className={inputClass}
              />
            </label>
            <label className="block text-sm font-medium text-gray-700">
              새 비밀번호 ({MIN_LENGTH}자 이상)
              <input
                type={inputType}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                required
                className={inputClass}
              />
            </label>
            <label className="block text-sm font-medium text-gray-700">
              새 비밀번호 확인
              <input
                type={inputType}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                required
                className={inputClass}
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={showPasswords}
                onChange={(e) => setShowPasswords(e.target.checked)}
              />
              비밀번호 보기
            </label>
            {error && (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-lg bg-purple-600 py-3 font-medium text-white hover:bg-purple-700 disabled:opacity-50"
            >
              {saving ? "바꾸는 중..." : "비밀번호 바꾸기"}
            </button>
            <Link href="/admin" className="block text-center text-sm text-gray-500 hover:text-purple-600">
              취소
            </Link>
          </form>
        )}
      </div>
    </div>
  );
}
