// 사진은 Firestore 문서 안에 글자로 저장한다. 문서 하나가 1MB를 넘을 수 없어 그 아래로 줄인다.
const MAX_CHARS = 700_000;

function load(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error("사진을 열지 못함")); };
    image.src = url;
  });
}

export async function shrinkPhoto(file: File): Promise<string> {
  const image = await load(file);
  for (const [longest, quality] of [[1200, 0.8], [1000, 0.7], [800, 0.65], [600, 0.6]]) {
    const scale = Math.min(1, longest / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    const context = canvas.getContext("2d");
    if (!context) break;
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const result = canvas.toDataURL("image/jpeg", quality);
    if (result.length <= MAX_CHARS) return result;
  }
  throw new Error("사진을 충분히 줄이지 못함");
}
