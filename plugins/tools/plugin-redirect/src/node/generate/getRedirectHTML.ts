import { escapeHtmlAttribute } from '@vuepress/helper'

import { getRedirectScript } from '../utils/redirectUrl.js'

export const getRedirectHTML = (redirectUrl: string): string => {
  const escapedUrl = escapeHtmlAttribute(redirectUrl)

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="robots" content="noindex">
  <meta http-equiv="refresh" content="0; url=${escapedUrl}">
  <link rel="canonical" href="${escapedUrl}">
  <title>Redirecting...</title>
  <script>
${getRedirectScript(redirectUrl)}
  </script>
</head>
<body>
  <p>Redirecting...</p>
</body>
</html>
`
}
