/** 주소의 ?이름=값 에서 값 하나를 꺼낸다. */
export const one = (value: string | string[] | undefined): string => (Array.isArray(value) ? value[0] : value) ?? "";
