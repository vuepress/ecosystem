import { escapeJsonForScript, removeEndingSlash } from '@vuepress/helper'

import type { RedirectBehaviorConfig } from '../../shared/index.js'

const serializeScriptValue = (value: unknown): string =>
  escapeJsonForScript(JSON.stringify(value))

export const getLocaleRedirectHTML = (
  {
    config,
    defaultBehavior,
    defaultLocale,
    localeFallback,
  }: RedirectBehaviorConfig,
  availableLocales: string[],
  base: string,
): string => {
  const basePath = removeEndingSlash(base)

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="robots" content="noindex">
  <title>Redirecting...</title>
  <script>
    const { hash, origin, pathname, search } = window.location;
    const routePath = pathname.slice(${base.length});
    const basePath = ${serializeScriptValue(basePath)};
    const { languages } = window.navigator;
    const anchor = hash.slice(1);
    // normalize a lone "?" to an empty query (browsers already report "")
    const query = search === "?" ? "" : search;

    const config = ${serializeScriptValue(config)};
    const availableLocales = ${serializeScriptValue(availableLocales)};
    const defaultLocale = ${
      availableLocales.includes(defaultLocale)
        ? serializeScriptValue(defaultLocale)
        : 'availableLocales[0]'
    };
    const defaultBehavior = ${serializeScriptValue(defaultBehavior)}

    let matchedLocalePath = null;

    // get matched locale
    findLanguage:
      for (const lang of languages)
        for (const [localePath, langs] of Object.entries(config))
          if (langs.includes(lang)) {
${
  localeFallback
    ? `\
            if (!availableLocales.includes(localePath))
              continue;
`
    : ``
}\
            matchedLocalePath = localePath;
            break findLanguage;
          }

    // default link
    const defaultLink = defaultLocale? \`\${origin}\${basePath}\${defaultLocale}\${routePath}\${query}\${anchor? \`#\${anchor}\`: ""}\`: null;

    // a locale matches
    if (matchedLocalePath) {
      const localeLink = \`\${origin}\${basePath}\${matchedLocalePath}\${routePath}\${query}\${anchor? \`#\${anchor}\`: ""}\`;

      if (availableLocales.includes(matchedLocalePath)) {
        location.href = localeLink;
      }
      // the page does not exist
      else {
        // locale homepage
        if (defaultBehavior === "homepage") {
          location.href = \`\${origin}\${basePath}\${matchedLocalePath}\`;
        }
        // default locale page
        else if (defaultBehavior === "defaultLocale" && defaultLink) {
          location.href = defaultLink;
        }
        // as is to get a 404 page of that locale
        else {
          location.href = localeLink;
        }
      }
    }
    // we have a default page
    else if (defaultLink) {
      location.href = defaultLink;
    }
    else {
      location.href = \`\${origin}\${basePath}/404.html\`;
    }
  </script>
</head>
<body>
  <p>Redirecting...</p>
</body>
</html>
`
}
