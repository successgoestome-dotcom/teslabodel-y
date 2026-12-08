export function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export const IMG = (name: string) =>
  `https://digitalassets.tesla.com/tesla-contents/image/upload/f_auto,q_auto/${name}`;

export const VID = (path: string) =>
  `https://digitalassets.tesla.com/tesla-contents/video/upload/f_auto,${path}`;
