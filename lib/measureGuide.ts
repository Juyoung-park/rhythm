/**
 * 치수 재는 법의 항목. 어머니가 쓰는 치수표를 따르고 목선 둘레, 암홀둘레, 등 너비, 상의 길이를 더했다.
 * 번호는 적힌 순서대로 매겨지므로, 항목을 끼워 넣으면 그림과 목록이 함께 바뀐다.
 */
export const GUIDE = [
  { title: "목", color: "#6b3fa0", items: [
    ["neckFront", "앞 목선 둘레", "옷의 목선 앞쪽, 한쪽 목 옆에서 목 앞점(FNP)을 지나 반대쪽 목 옆까지"],
    ["neckBack", "뒤 목선 둘레", "옷의 목선 뒤쪽, 한쪽 목 옆에서 목 뒤 중심점(BNP)을 지나 반대쪽 목 옆까지"],
  ] },
  { title: "팔", color: "#1f7a4d", items: [
    ["sleeve", "소매 길이", "어깨 끝점에서 팔 바깥쪽을 따라 손목까지"],
    ["elbowLength", "팔꿈치 길이", "어깨 끝점에서 팔꿈치까지"],
    ["upperArm", "위팔 둘레", "위팔의 가장 굵은 곳 한 바퀴"],
    ["elbow", "팔꿈치 둘레", "팔꿈치 한 바퀴"],
    ["wrist", "손목 둘레", "손목뼈를 지나 한 바퀴"],
    ["armholeFront", "앞 암홀둘레", "옷에서 소매가 달리는 둥근 선의 앞쪽, 어깨 끝점에서 겨드랑이 아래까지"],
    ["armholeBack", "뒤 암홀둘레", "같은 둥근 선의 뒤쪽, 어깨 끝점에서 겨드랑이 아래까지"],
  ] },
  { title: "상체", color: "#b0122b", items: [
    ["bust", "가슴둘레", "가슴의 가장 나온 점(BP)을 지나 수평으로 한 바퀴"],
    ["backWidth", "등 너비", "가슴둘레와 같은 높이에서 등 쪽만, 왼쪽 옆선에서 오른쪽 옆선까지"],
    ["backLength", "등 길이", "목 뒤 중심점에서 허리선까지"],
    ["shoulder", "어깨너비", "한쪽 어깨 끝점에서 목 뒤 중심점을 지나 반대쪽 어깨 끝점까지"],
    ["waistHeight", "허리 높이", "허리선에서 바닥까지"],
  ] },
  { title: "허리와 엉덩이", color: "#181314", items: [
    ["waist", "허리둘레", "허리선(WL), 허리의 가장 가는 곳 한 바퀴"],
    ["topFront", "앞 상의 길이", "앞 목선 가운데(FNP)에서 중간 엉덩이선(MHL)까지 앞쪽으로"],
    ["topBack", "뒤 상의 길이", "뒤 목선 가운데(BNP)에서 중간 엉덩이선(MHL)까지 뒤쪽으로"],
    ["midHip", "중간 엉덩이둘레", "허리선과 엉덩이선의 중간(MHL) 한 바퀴"],
    ["hip", "엉덩이둘레", "엉덩이선(HL), 엉덩이의 가장 나온 곳 한 바퀴"],
    ["hipLength", "엉덩이 길이", "허리선에서 엉덩이선까지"],
    ["kneeLength", "무릎 길이", "허리선에서 무릎까지"],
  ] },
  { title: "다리", color: "#1f5fae", items: [
    ["thigh", "넓적다리 둘레", "넓적다리의 가장 굵은 곳 한 바퀴"],
    ["knee", "무릎 둘레", "무릎 한 바퀴"],
    ["calf", "종아리 둘레", "종아리의 가장 굵은 곳 한 바퀴"],
    ["ankle", "발목 둘레", "복사뼈를 지나 한 바퀴"],
    ["heel", "발뒤꿈치 둘레", "발등에서 발뒤꿈치를 지나 한 바퀴"],
    ["rise", "밑 위 길이", "허리선에서 가랑이까지 수직으로"],
    ["inseam", "밑 아래 길이", "가랑이에서 발목까지"],
    ["crotch", "밑 위 앞뒤 길이", "앞 허리선에서 가랑이를 지나 뒤 허리선까지"],
    ["pants", "팬츠 길이", "허리선에서 발목까지"],
    ["depth", "몸 두께", "옆에서 보아 배 앞에서 엉덩이 뒤까지"],
  ] },
] as const;

export type GuideKey = (typeof GUIDE)[number]["items"][number][0];

const ORDER = GUIDE.flatMap((group) => group.items.map(([key]) => ({ key: key as GuideKey, color: group.color as string })));

export const guideNumber = (key: GuideKey): number => ORDER.findIndex((item) => item.key === key) + 1;
export const guideColor = (key: GuideKey): string => ORDER.find((item) => item.key === key)!.color;
