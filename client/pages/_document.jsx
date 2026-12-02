import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <meta charSet="utf-8" />
        <meta name="theme-color" content="#9d1b81" />
        <meta name="application-name" content="Kyu-R" />

        <script
          dangerouslySetInnerHTML={{
            __html: "(function () {\n  var key = \"kyu-r:appearance:v1\";\n  var palettes = {\n    default: { light: \"#9d1b81\", dark: \"#f2b8e5\" },\n    violet: { light: \"#6750a4\", dark: \"#cfbdff\" },\n    blue: { light: \"#3565b8\", dark: \"#adc7ff\" },\n    teal: { light: \"#006a60\", dark: \"#80d5c9\" },\n    green: { light: \"#496b2d\", dark: \"#aed18f\" },\n    orange: { light: \"#925000\", dark: \"#ffb979\" }\n  };\n  var fonts = {\n    inter: [\"Inter\", \"400;500;600;700\"],\n    \"source-serif\": [\"Source+Serif+4\", \"400;500;600;700\"],\n    lora: [\"Lora\", \"400;500;600;700\"],\n    newsreader: [\"Newsreader\", \"400;500;600;700\"],\n    \"dm-sans\": [\"DM+Sans\", \"400;500;600;700;800\"],\n    manrope: [\"Manrope\", \"400;500;600;700;800\"],\n    roboto: [\"Roboto\", \"400;500;600;700;800\"],\n    \"open-sans\": [\"Open+Sans\", \"400;500;600;700;800\"],\n    \"atkinson-hyperlegible\": [\"Atkinson+Hyperlegible\", \"400;700\"],\n    \"ibm-plex-sans\": [\"IBM+Plex+Sans\", \"400;500;600;700\"],\n    \"nunito-sans\": [\"Nunito+Sans\", \"400;500;600;700;800\"],\n    \"work-sans\": [\"Work+Sans\", \"400;500;600;700;800\"],\n    merriweather: [\"Merriweather\", \"400;500;600;700;800\"],\n    literata: [\"Literata\", \"400;500;600;700;800\"]\n  };\n  try {\n    var preferences = JSON.parse(localStorage.getItem(key) || \"{}\") || {};\n    var colorTheme = Object.prototype.hasOwnProperty.call(palettes, preferences.colorTheme) ? preferences.colorTheme : \"default\";\n    var systemDark = window.matchMedia && window.matchMedia(\"(prefers-color-scheme: dark)\").matches;\n    var dark = preferences.theme === \"dark\" || (preferences.theme !== \"light\" && systemDark);\n    var root = document.documentElement;\n    root.classList.toggle(\"dark\", Boolean(dark));\n    root.dataset.colorTheme = colorTheme;\n    root.dataset.reducedMotion = preferences.reducedMotion ? \"true\" : \"false\";\n    var fontMode = preferences.fontMode === \"global\" ? \"global\" : \"adaptive\";\n    root.dataset.fontMode = fontMode;\n    var fontFamily = fontMode === \"global\" && Object.prototype.hasOwnProperty.call(fonts, preferences.fontFamily) ? preferences.fontFamily : \"brand\";\n    root.dataset.fontFamily = fontFamily;\n    if (fontMode === \"global\" && fontFamily !== \"brand\") {\n      var fontLink = document.createElement(\"link\");\n      fontLink.id = \"kyu-r-selected-font\";\n      fontLink.rel = \"stylesheet\";\n      fontLink.href = \"https://fonts.googleapis.com/css2?family=\" + fonts[fontFamily][0] + \":wght@\" + fonts[fontFamily][1] + \"&display=swap\";\n      document.head.appendChild(fontLink);\n    }\n    if (fontMode === \"adaptive\") {\n      var readingLink = document.createElement(\"link\");\n      readingLink.id = \"kyu-r-reading-font\";\n      readingLink.rel = \"stylesheet\";\n      readingLink.href = \"https://fonts.googleapis.com/css2?family=Source+Serif+4:wght@400;500;600;700&display=swap\";\n      document.head.appendChild(readingLink);\n    }\n    var accent = palettes[colorTheme][dark ? \"dark\" : \"light\"];\n    var svg = '<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 380\"><rect width=\"380\" height=\"380\" rx=\"80\" fill=\"' + accent + '\"/><g fill=\"none\" stroke=\"#fff\" stroke-width=\"14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M190 82 C190 113 225 116 245 139 C266 163 251 196 222 202 C196 207 177 188 184 166 C188 153 202 147 214 153\"/><path d=\"M190 82 C190 113 225 116 245 139 C266 163 251 196 222 202 C196 207 177 188 184 166 C188 153 202 147 214 153\" transform=\"rotate(90 190 190)\"/><path d=\"M190 82 C190 113 225 116 245 139 C266 163 251 196 222 202 C196 207 177 188 184 166 C188 153 202 147 214 153\" transform=\"rotate(180 190 190)\"/><path d=\"M190 82 C190 113 225 116 245 139 C266 163 251 196 222 202 C196 207 177 188 184 166 C188 153 202 147 214 153\" transform=\"rotate(270 190 190)\"/></g><g fill=\"#fff\"><circle cx=\"190\" cy=\"82\" r=\"8\"/><circle cx=\"298\" cy=\"190\" r=\"8\"/><circle cx=\"190\" cy=\"298\" r=\"8\"/><circle cx=\"82\" cy=\"190\" r=\"8\"/></g></svg>';\n    var href = \"data:image/svg+xml,\" + encodeURIComponent(svg);\n    var icon = document.querySelector('link[rel~=\"icon\"]');\n    if (!icon) {\n      icon = document.createElement(\"link\");\n      icon.rel = \"icon\";\n      document.head.appendChild(icon);\n    }\n    icon.type = \"image/svg+xml\";\n    icon.href = href;\n    var themeColor = document.querySelector('meta[name=\"theme-color\"]');\n    if (themeColor) themeColor.content = accent;\n  } catch (error) {}\n})();",
          }}
        />
        <meta name="description" content="Learn. Compete. Grow. A real-time multiplayer educational quiz platform for Filipino students." />

        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="apple-touch-icon" href="/app_icon.svg" />

        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />

        <meta property="og:type" content="website" />
        <meta property="og:title" content="Kyu-R" />
        <meta property="og:description" content="Learn. Compete. Grow. A real-time multiplayer educational quiz platform for Filipino students." />
        <meta property="og:image" content="/og-image.png" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Kyu-R" />
        <meta name="twitter:description" content="Learn. Compete. Grow." />
        <meta name="twitter:image" content="/og-image.png" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}