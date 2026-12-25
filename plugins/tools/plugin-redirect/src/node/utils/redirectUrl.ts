import { serializeScriptString } from '@vuepress/helper'

/**
 * Get the script that redirects to a target while preserving the visitor hash
 *
 * The visitor hash is only appended when the target does not already contain
 * one, so a target like `/page.html#section` never becomes a double-hash URL.
 *
 * 获取重定向到目标并保留访问者 hash 的脚本
 *
 * 仅当目标本身不含 hash 时才追加访问者的 hash，因此 `/page.html#section` 不会变成双 hash URL。
 *
 * @param redirectUrl - The redirect target / 重定向目标
 * @returns The script content / 脚本内容
 */
export const getRedirectScript = (redirectUrl: string): string => `{
  const target = ${serializeScriptString(redirectUrl)};
  const anchor = window.location.hash.slice(1);
  window.location.replace(
    anchor && !target.includes("#") ? target + "#" + anchor : target,
  );
}`
