import { useState } from "react";
import { installApp, isApple, isInstalled, useCanInstall } from "../../lib/installApp";

const APPLE = [
  "사파리에서 이 화면을 열어요.",
  "공유 단추(네모에서 위로 나가는 화살표)를 눌러요. 안 보이면 주소창 옆의 점 세 개를 먼저 눌러요.",
  "아래로 내려 '홈 화면에 추가'를 눌러요.",
  "'웹 앱으로 열기'가 보이면 켜고, '추가'를 눌러요.",
  "홈 화면에 생긴 '신나리'를 열고 한 번만 로그인해요.",
];
const OTHER = [
  "크롬이나 삼성 인터넷에서 이 화면을 열어요.",
  "브라우저 메뉴(점 세 개나 줄 세 개)를 눌러요.",
  "'앱 설치'나 '홈 화면에 추가'를 눌러요.",
  "홈 화면에 생긴 '신나리'를 열어요.",
];

/** 더보기의 설치 줄. 설치 창을 띄울 수 있으면 바로 띄우고, 아니면 방법을 보여 준다. */
export default function InstallApp({ className, onInstalled }: { className: string; onInstalled: () => void }) {
  const ready = useCanInstall();
  const [open, setOpen] = useState(false);
  if (isInstalled()) return null;
  const press = async () => {
    if (ready && await installApp().catch(() => false)) onInstalled();
    else if (!ready) setOpen(!open);
  };
  return (
    <>
      <button type="button" className={className} aria-expanded={ready ? undefined : open} onClick={press}>앱으로 설치</button>
      {open && !ready && (
        <ol className="list-decimal space-y-2 border-b border-line bg-surface py-4 pl-10 pr-4 text-lg">
          {(isApple() ? APPLE : OTHER).map((step) => <li key={step}>{step}</li>)}
        </ol>
      )}
    </>
  );
}
