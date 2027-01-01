import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/router";
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from "firebase/auth";
import { AdminPage } from "../../components/admin/AdminShell";
import { Button, ErrorNote, Field } from "../../components/admin/ui";
import { useUser } from "../../context/UserContext";
import { ADMIN_EMAIL } from "../../lib/useAdmin";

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
  const { user } = useUser();
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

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

  const inputType = showPasswords ? "text" : "password";

  return (
    <AdminPage narrow needsData={false} title="비밀번호 바꾸기" back={{ label: "더보기", onClick: () => router.push("/admin/more") }}>
      {done ? (
        <div role="status" className="space-y-5">
          <p className="text-xl">비밀번호가 바뀌었어요. 다음 로그인부터 새 비밀번호를 쓰세요.</p>
          <Button className="w-full" onClick={() => router.push("/admin")}>홈으로</Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <input type="email" value={ADMIN_EMAIL} autoComplete="username" readOnly hidden />
          <Field label="지금 비밀번호" type={inputType} value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} autoComplete="current-password" required />
          <Field label="새 비밀번호" type={inputType} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" required hint={`${MIN_LENGTH}자 이상으로 정해주세요.`} />
          <Field label="새 비밀번호 한 번 더" type={inputType} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="new-password" required />
          <label className="flex min-h-12 items-center gap-3 text-lg">
            <input type="checkbox" checked={showPasswords} onChange={(e) => setShowPasswords(e.target.checked)} className="h-7 w-7 accent-purple-700" />
            비밀번호 보기
          </label>
          {error && <ErrorNote>{error}</ErrorNote>}
          <Button type="submit" disabled={saving} className="w-full text-xl">{saving ? "바꾸는 중..." : "비밀번호 바꾸기"}</Button>
        </form>
      )}
    </AdminPage>
  );
}
