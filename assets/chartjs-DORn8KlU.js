import{F as e,G as t,f as n,j as r,l as i,m as a,o,p as s}from"./runtime-core.esm-bundler-D4bu6nrV.js";import{g as c}from"./app-CGCKWsui.js";var l=JSON.parse(`{"path":"/zh/plugins/markdown/markdown-chart/chartjs.html","title":"Chart.js","lang":"zh-CN","frontmatter":{"icon":"chart-bar-increasing","description":"Chart.js 为你 VuePress 站点中的 Markdown 文件添加 Chart.js 支持。 安装 在你的项目中安装 Chart.js： 然后通过以下方式启用： .vuepress/config.ts 语法 你应该尽可能使用 json 代码块来提供你的图表数据配置，但如果需要动态生成数据，你也可以使用脚本块。js 或 javascript ...","head":[["script",{"type":"application/ld+json"},"{\\"@context\\":\\"https://schema.org\\",\\"@type\\":\\"Article\\",\\"headline\\":\\"Chart.js\\",\\"dateModified\\":\\"2026-09-30T01:42:34.000Z\\",\\"author\\":[]}"],["meta",{"property":"og:url","content":"https://vuepress.github.io/ecosystem/zh/plugins/markdown/markdown-chart/chartjs.html"}],["meta",{"property":"og:site_name","content":"VuePress 生态系统"}],["meta",{"property":"og:title","content":"Chart.js"}],["meta",{"property":"og:description","content":"Chart.js 为你 VuePress 站点中的 Markdown 文件添加 Chart.js 支持。 安装 在你的项目中安装 Chart.js： 然后通过以下方式启用： .vuepress/config.ts 语法 你应该尽可能使用 json 代码块来提供你的图表数据配置，但如果需要动态生成数据，你也可以使用脚本块。js 或 javascript ..."}],["meta",{"property":"og:type","content":"article"}],["meta",{"property":"og:locale","content":"zh-CN"}],["meta",{"property":"og:locale:alternate","content":"en-US"}],["meta",{"property":"og:updated_time","content":"2026-09-30T01:42:34.000Z"}],["meta",{"property":"article:modified_time","content":"2026-09-30T01:42:34.000Z"}],["link",{"rel":"canonical","href":"https://ecosystem.vuepress.dev/zh/plugins/markdown/markdown-chart/chartjs.html"}],["link",{"rel":"alternate","hreflang":"en-us","href":"https://vuepress.github.io/ecosystem/plugins/markdown/markdown-chart/chartjs.html"}],["link",{"rel":"alternate","type":"application/atom+xml","href":"https://vuepress.github.io/ecosystem/zh/atom.xml","title":"VuePress 生态系统 Atom Feed"}],["link",{"rel":"alternate","type":"application/json","href":"https://vuepress.github.io/ecosystem/zh/feed.json","title":"VuePress 生态系统 JSON Feed"}],["link",{"rel":"alternate","type":"application/rss+xml","href":"https://vuepress.github.io/ecosystem/zh/rss.xml","title":"VuePress 生态系统 RSS Feed"}]]},"git":{"updatedTime":1790732554000,"contributors":[{"name":"Mister-Hope","username":"Mister-Hope","email":"mister-hope@outlook.com","commits":4,"avatar":"https://avatars.githubusercontent.com/Mister-Hope?v=4","url":"https://github.com/Mister-Hope"}],"changelog":[{"hash":"b21f562e481e8c8dca8fabe12eab2470e51fc2dc","time":1790732554000,"email":"mister-hope@outlook.com","author":"Mister-Hope","message":"test(plugin-markdown-chart): add unit tests (#966)"},{"hash":"d715a57864b9929e2dfc5ac22f4cc956f0340dec","time":1790570443000,"email":"mister-hope@outlook.com","author":"Mister-Hope","message":"docs: rebuild docs (#925)"},{"hash":"795eeec15c9a889905a67ccac8f3fbee6089b4bd","time":1764135625000,"email":"mister-hope@outlook.com","author":"Mister-Hope","message":"feat(plugin-markdown-chart)!: avoid potential XSS attack (#574)"},{"hash":"7f5fdff8c26f865b21697b3c6d29bb49d9b20ba4","time":1749285836000,"email":"mister-hope@outlook.com","author":"Mister-Hope","message":"feat: add plugin-markdown-chart (#249)"}]},"autoDesc":true,"filePathRelative":"zh/plugins/markdown/markdown-chart/chartjs.md"}`),u={name:`chartjs.md`};function d(c,l,u,d,f,p){let m=e(`VPCodeTabs`),h=e(`ChartJS`),g=e(`VPPreview`);return r(),i(`div`,null,[l[12]||=n(`<h1 id="chart-js" tabindex="-1"><a class="header-anchor" href="#chart-js"><span>Chart.js</span></a></h1><p>为你 VuePress 站点中的 Markdown 文件添加 <a href="https://www.chartjs.org/docs/latest/" target="_blank" rel="noopener noreferrer">Chart.js</a> 支持。</p><h2 id="installation" tabindex="-1"><a class="header-anchor" href="#installation"><span>安装</span></a></h2><p>在你的项目中安装 <a href="https://www.chartjs.org/docs/latest/" target="_blank" rel="noopener noreferrer">Chart.js</a>：</p>`,4),a(m,{data:[{id:`pnpm`},{id:`yarn`},{id:`npm`}],"tab-id":`shell`},{title0:t(({value:e,isActive:t})=>[...l[0]||=[s(`pnpm`,-1)]]),title1:t(({value:e,isActive:t})=>[...l[1]||=[s(`yarn`,-1)]]),title2:t(({value:e,isActive:t})=>[...l[2]||=[s(`npm`,-1)]]),tab0:t(({value:e,isActive:t})=>[...l[3]||=[o(`div`,{class:`language-bash`,"data-highlighter":`shiki`,"data-ext":`bash`,style:{"--shiki-light":`#383A42`,"--shiki-dark":`#abb2bf`,"--shiki-light-bg":`#FAFAFA`,"--shiki-dark-bg":`#282c34`}},[o(`pre`,{class:`shiki shiki-themes one-light one-dark-pro vp-code`},[o(`code`,{class:`language-bash`},[o(`span`,{class:`line`},[o(`span`,{style:{"--shiki-light":`#4078F2`,"--shiki-dark":`#61AFEF`}},`pnpm`),o(`span`,{style:{"--shiki-light":`#50A14F`,"--shiki-dark":`#98C379`}},` add`),o(`span`,{style:{"--shiki-light":`#986801`,"--shiki-dark":`#D19A66`}},` -D`),o(`span`,{style:{"--shiki-light":`#50A14F`,"--shiki-dark":`#98C379`}},` chart.js`)])])])],-1)]]),tab1:t(({value:e,isActive:t})=>[...l[4]||=[o(`div`,{class:`language-bash`,"data-highlighter":`shiki`,"data-ext":`bash`,style:{"--shiki-light":`#383A42`,"--shiki-dark":`#abb2bf`,"--shiki-light-bg":`#FAFAFA`,"--shiki-dark-bg":`#282c34`}},[o(`pre`,{class:`shiki shiki-themes one-light one-dark-pro vp-code`},[o(`code`,{class:`language-bash`},[o(`span`,{class:`line`},[o(`span`,{style:{"--shiki-light":`#4078F2`,"--shiki-dark":`#61AFEF`}},`yarn`),o(`span`,{style:{"--shiki-light":`#50A14F`,"--shiki-dark":`#98C379`}},` add`),o(`span`,{style:{"--shiki-light":`#986801`,"--shiki-dark":`#D19A66`}},` -D`),o(`span`,{style:{"--shiki-light":`#50A14F`,"--shiki-dark":`#98C379`}},` chart.js`)])])])],-1)]]),tab2:t(({value:e,isActive:t})=>[...l[5]||=[o(`div`,{class:`language-bash`,"data-highlighter":`shiki`,"data-ext":`bash`,style:{"--shiki-light":`#383A42`,"--shiki-dark":`#abb2bf`,"--shiki-light-bg":`#FAFAFA`,"--shiki-dark-bg":`#282c34`}},[o(`pre`,{class:`shiki shiki-themes one-light one-dark-pro vp-code`},[o(`code`,{class:`language-bash`},[o(`span`,{class:`line`},[o(`span`,{style:{"--shiki-light":`#4078F2`,"--shiki-dark":`#61AFEF`}},`npm`),o(`span`,{style:{"--shiki-light":`#50A14F`,"--shiki-dark":`#98C379`}},` i`),o(`span`,{style:{"--shiki-light":`#986801`,"--shiki-dark":`#D19A66`}},` -D`),o(`span`,{style:{"--shiki-light":`#50A14F`,"--shiki-dark":`#98C379`}},` chart.js`)])])])],-1)]]),_:1}),l[13]||=n(`<p>然后通过以下方式启用：</p><div class="vp-code-block-with-title"><div class="vp-code-block-title-bar" data-title=".vuepress/config.ts"><span>.vuepress/config.ts</span></div><div class="language-ts line-numbers-mode" data-highlighter="shiki" data-ext="ts" style="--shiki-light:#383A42;--shiki-dark:#abb2bf;--shiki-light-bg:#FAFAFA;--shiki-dark-bg:#282c34;"><pre class="shiki shiki-themes one-light one-dark-pro vp-code"><code class="language-ts"><span class="line"><span style="--shiki-light:#A626A4;--shiki-dark:#C678DD;">import</span><span style="--shiki-light:#383A42;--shiki-dark:#ABB2BF;"> { </span><span style="--shiki-light:#E45649;--shiki-dark:#E06C75;">markdownChartPlugin</span><span style="--shiki-light:#383A42;--shiki-dark:#ABB2BF;"> } </span><span style="--shiki-light:#A626A4;--shiki-dark:#C678DD;">from</span><span style="--shiki-light:#50A14F;--shiki-dark:#98C379;"> &#39;@vuepress/plugin-markdown-chart&#39;</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#A626A4;--shiki-dark:#C678DD;">export</span><span style="--shiki-light:#E45649;--shiki-dark:#C678DD;"> default</span><span style="--shiki-light:#383A42;--shiki-dark:#ABB2BF;"> {</span></span>
<span class="line"><span style="--shiki-light:#E45649;--shiki-dark:#E06C75;">  plugins</span><span style="--shiki-light:#0184BC;--shiki-dark:#ABB2BF;">:</span><span style="--shiki-light:#383A42;--shiki-dark:#ABB2BF;"> [</span></span>
<span class="line"><span style="--shiki-light:#4078F2;--shiki-dark:#61AFEF;">    markdownChartPlugin</span><span style="--shiki-light:#383A42;--shiki-dark:#ABB2BF;">({</span></span>
<span class="line"><span style="--shiki-light:#A0A1A7;--shiki-light-font-style:italic;--shiki-dark:#7F848E;--shiki-dark-font-style:italic;">      // 启用 Chart.js</span></span>
<span class="line highlighted"><span style="--shiki-light:#E45649;--shiki-dark:#E06C75;">      chartjs</span><span style="--shiki-light:#0184BC;--shiki-dark:#ABB2BF;">:</span><span style="--shiki-light:#986801;--shiki-dark:#D19A66;"> true</span><span style="--shiki-light:#383A42;--shiki-dark:#ABB2BF;">,</span></span>
<span class="line"><span style="--shiki-light:#383A42;--shiki-dark:#ABB2BF;">    }),</span></span>
<span class="line"><span style="--shiki-light:#383A42;--shiki-dark:#ABB2BF;">  ],</span></span>
<span class="line"><span style="--shiki-light:#383A42;--shiki-dark:#ABB2BF;">}</span></span></code></pre><div class="vp-line-numbers" aria-hidden="true" style="counter-reset:line-number 0;"><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div></div></div></div><h2 id="syntax" tabindex="-1"><a class="header-anchor" href="#syntax"><span>语法</span></a></h2><div class="language-md" data-highlighter="shiki" data-ext="md" style="--shiki-light:#383A42;--shiki-dark:#abb2bf;--shiki-light-bg:#FAFAFA;--shiki-dark-bg:#282c34;"><pre class="shiki shiki-themes one-light one-dark-pro vp-code"><code class="language-md"><span class="line"><span style="--shiki-light:#383A42;--shiki-dark:#ABB2BF;">::: chartjs 图表标题</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#383A42;--shiki-dark:#ABB2BF;">\`\`\`json</span></span>
<span class="line"><span style="--shiki-light:#383A42;--shiki-dark:#ABB2BF;">{</span></span>
<span class="line"><span style="--shiki-light:#A0A1A7;--shiki-light-font-style:italic;--shiki-dark:#7F848E;--shiki-dark-font-style:italic;">  // 你的图表配置</span></span>
<span class="line"><span style="--shiki-light:#383A42;--shiki-dark:#ABB2BF;">}</span></span>
<span class="line"><span style="--shiki-light:#383A42;--shiki-dark:#ABB2BF;">\`\`\`</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#383A42;--shiki-dark:#ABB2BF;">:::</span></span></code></pre></div><p>你应该尽可能使用 <code>json</code> 代码块来提供你的图表数据配置，但如果需要动态生成数据，你也可以使用脚本块。<code>js</code> 或 <code>javascript</code> 代码块均受支持。你应当将图表配置对象赋值给 <code>config</code> 变量。</p><div class="hint-container warning"><p class="hint-container-title">注意</p><p>出于安全考虑，你需要手动允许特定文件中的脚本块。请在插件选项中设置 <code>DANGEROUS_ALLOW_SCRIPT_EXECUTION: true</code> 和 <code>DANGEROUS_SCRIPT_EXECUTION_ALLOWLIST: [&#39;your/file/path.md&#39;]</code>。</p></div><h2 id="demo" tabindex="-1"><a class="header-anchor" href="#demo"><span>案例</span></a></h2>`,7),a(g,{title:`块状图`},{content:t(()=>[a(h,{config:`eJyNUrtOwzAU3fsVlieQLBQnJBA2xEcgUXVwGitERHHluEOFsrHAijowsCAhgVgQYqIDf5OUv+DactsEJaVDnPs4Puce614PEMJqNuH4BOGISUx0IWaKQUE3IctYxLMC8iGuv56Wtx+YILy8f7TRz+LGRvXiexV9vtmoen3Q0UjzWuaCK8NmKsiqbJT0JNXdvH5+qebvZh7btVMNqUsQDQnyCPIJgsSz7AYVsfFVIsU0j89EJmRDyLRlErE914eLIVBQD647B+5+Q2cF8g+hH0Df9QDdAzJMrhMQdAxfD+gIMDQ0U/fLUR/8UEfrac5tetSH0QMYz4DWmNYrCBlzuesL0P/9d0La7jshbe+dkD/O+5XWvgGyxfV5GqtLcE1tozT/EZyl2W4xUanI9QraBS/GLOObHCqzRqJ5eZLmp+qCSwENJae8Ra3PclAOfgFjv8GB`,title:`%E4%B8%80%E4%B8%AA%E5%9D%97%E7%8A%B6%E5%9B%BE%E6%A1%88%E4%BE%8B`})]),code:t(()=>[...l[6]||=[o(`div`,{class:`language- line-numbers-mode`,"data-highlighter":`shiki`,"data-ext":``,style:{"--shiki-light":`#383A42`,"--shiki-dark":`#abb2bf`,"--shiki-light-bg":`#FAFAFA`,"--shiki-dark-bg":`#282c34`}},[o(`pre`,{class:`shiki shiki-themes one-light one-dark-pro vp-code`},[o(`code`,{class:`language-`},[o(`span`,{class:`line`},[o(`span`,null,`::: chartjs 一个块状图案例`)]),s(`
`),o(`span`,{class:`line`},[o(`span`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,"```json")]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`{`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`  "type": "bar",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`  "data": {`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`    "labels": ["红色", "蓝色", "黄色", "绿色", "紫色", "橙色"],`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`    "datasets": [`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`      {`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "label": "投票数",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "data": [12, 19, 3, 5, 2, 3],`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "backgroundColor": [`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`          "rgba(255, 99, 132, 0.2)",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`          "rgba(54, 162, 235, 0.2)",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`          "rgba(255, 206, 86, 0.2)",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`          "rgba(75, 192, 192, 0.2)",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`          "rgba(153, 102, 255, 0.2)",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`          "rgba(255, 159, 64, 0.2)"`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        ],`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "borderColor": [`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`          "rgba(255, 99, 132, 1)",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`          "rgba(54, 162, 235, 1)",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`          "rgba(255, 206, 86, 1)",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`          "rgba(75, 192, 192, 1)",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`          "rgba(153, 102, 255, 1)",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`          "rgba(255, 159, 64, 1)"`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        ],`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "borderWidth": 1`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`      }`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`    ]`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`  },`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`  "options": {`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`    "scales": {`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`      "y": {`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "beginAtZero": true`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`      }`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`    }`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`  }`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`}`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,"```")]),s(`
`),o(`span`,{class:`line`},[o(`span`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`:::`)])])]),o(`div`,{class:`vp-line-numbers`,"aria-hidden":`true`,style:{"counter-reset":`line-number 0`}},[o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`})])],-1)]]),_:1}),a(g,{title:`气泡图`},{content:t(()=>[a(h,{config:`eJyr5lJQUCqpLEhVslJQSipNSspJVdIBiaUkliQCxUDyUF5xakkxUCQaLKIAlQHL5iQmpeaADHi+Zs2THQ1Pdqx6NnXDs951L2e3gQ2DKoMaCTMAbIiCUgVQyMhAR0GpEsgwBjGKgAxDU4VahFa4QhOYQkO4QgOFWri6WCTbkhKTs9OL8kvzUpzzc/JBSpWK0pM0jExNdRQsLXUUDI2NNJWgyiEmxALJWq5aLgCVmkPj`,title:`%E4%B8%80%E4%B8%AA%E6%B0%94%E6%B3%A1%E5%9B%BE%E6%A1%88%E4%BE%8B`})]),code:t(()=>[...l[7]||=[o(`div`,{class:`language- line-numbers-mode`,"data-highlighter":`shiki`,"data-ext":``,style:{"--shiki-light":`#383A42`,"--shiki-dark":`#abb2bf`,"--shiki-light-bg":`#FAFAFA`,"--shiki-dark-bg":`#282c34`}},[o(`pre`,{class:`shiki shiki-themes one-light one-dark-pro vp-code`},[o(`code`,{class:`language-`},[o(`span`,{class:`line`},[o(`span`,null,`::: chartjs 一个气泡图案例`)]),s(`
`),o(`span`,{class:`line`},[o(`span`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,"```json")]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`{`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`  "type": "bubble",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`  "data": {`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`    "datasets": [`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`      {`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "label": "第一个数据集",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "data": [`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`          { "x": 20, "y": 30, "r": 15 },`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`          { "x": 40, "y": 10, "r": 10 }`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        ],`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "backgroundColor": "rgb(255, 99, 132)"`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`      }`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`    ]`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`  }`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`}`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,"```")]),s(`
`),o(`span`,{class:`line`},[o(`span`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`:::`)])])]),o(`div`,{class:`vp-line-numbers`,"aria-hidden":`true`,style:{"counter-reset":`line-number 0`}},[o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`})])],-1)]]),_:1}),a(g,{title:`线状图`},{content:t(()=>[a(h,{config:`eJyr5lJQUCqpLEhVslJQysnMS1XSAYmkJJYkAkVAskBeTmJSak4xkB+t9GRHw7M5HUo6CkpPdvXAWDs6oayns2fDZafAxFrXwtU1g1ixIBugdhSnloDNBYsoQO1D2Aly1LOOic9ntTxfswZo9ZMdq55N3fCsd93L2W1gh0IVQ50bbWaqo2BqqaNgYQDEhkC2GRADxUwMoJaCVadl5oBMTkvMKU5FEk7KL0pJLXLOz8kvAtlblJ6kYQ7Ua2hpBCY0kS0sSc0rzszPA6oz0DOECteC6VggWctVywUAjFhqNw==`,title:`%E4%B8%80%E4%B8%AA%E7%BA%BF%E7%8A%B6%E5%9B%BE%E6%A1%88%E4%BE%8B`})]),code:t(()=>[...l[8]||=[o(`div`,{class:`language- line-numbers-mode`,"data-highlighter":`shiki`,"data-ext":``,style:{"--shiki-light":`#383A42`,"--shiki-dark":`#abb2bf`,"--shiki-light-bg":`#FAFAFA`,"--shiki-dark-bg":`#282c34`}},[o(`pre`,{class:`shiki shiki-themes one-light one-dark-pro vp-code`},[o(`code`,{class:`language-`},[o(`span`,{class:`line`},[o(`span`,null,`::: chartjs 一个线状图案例`)]),s(`
`),o(`span`,{class:`line`},[o(`span`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,"```json")]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`{`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`  "type": "line",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`  "data": {`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`    "labels": ["一月", "二月", "三月", "四月", "五月", "六月", "七月"],`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`    "datasets": [`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`      {`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "label": "我的第一个数据集",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "data": [65, 59, 80, 81, 56, 55, 40],`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "fill": false,`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "borderColor": "rgb(75, 192, 192)",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "tension": 0.1`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`      }`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`    ]`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`  }`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`}`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,"```")]),s(`
`),o(`span`,{class:`line`},[o(`span`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`:::`)])])]),o(`div`,{class:`vp-line-numbers`,"aria-hidden":`true`,style:{"counter-reset":`line-number 0`}},[o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`})])],-1)]]),_:1}),a(g,{title:`玫瑰图`},{content:t(()=>[a(h,{config:`eJyr5lJQUCqpLEhVslJQKsjPSSxyLEpNVNIBCackliQChUFKgLycxKTUnGIgP1rp+a5FLzo3KekoKD3fvR/Kerm7BSbWuAHKejF5LogVCzINal5xagnYDLCIAtRshPkgVzzrmPh8VsvzNWue7Gh4smPVs6kbnvWuezm7DewoqGKo06INDXUUDM10FMx1FIyBLBOoVWA1SYnJ2elF+aV5Kc75OflFSLaCpYvSkzSMTE11FCwtgTqNjTSRzIdKmwNlDS2NwAQWabBuIwMgYWGGTdoA6DgjA6C7jAzMscibmoDcDjTdyNhUUwkuGwtl1YJpEK+Wq5YLALKFcXk=`,title:`%E4%B8%80%E4%B8%AA%E7%8E%AB%E7%91%B0%E5%9B%BE%E6%A1%88%E4%BE%8B`})]),code:t(()=>[...l[9]||=[o(`div`,{class:`language- line-numbers-mode`,"data-highlighter":`shiki`,"data-ext":``,style:{"--shiki-light":`#383A42`,"--shiki-dark":`#abb2bf`,"--shiki-light-bg":`#FAFAFA`,"--shiki-dark-bg":`#282c34`}},[o(`pre`,{class:`shiki shiki-themes one-light one-dark-pro vp-code`},[o(`code`,{class:`language-`},[o(`span`,{class:`line`},[o(`span`,null,`::: chartjs 一个玫瑰图案例`)]),s(`
`),o(`span`,{class:`line`},[o(`span`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,"```json")]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`{`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`  "type": "polarArea",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`  "data": {`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`    "labels": ["红色", "绿色", "黄色", "灰色", "蓝色"],`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`    "datasets": [`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`      {`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "label": "我的第一个数据集",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "data": [11, 16, 7, 3, 14],`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "backgroundColor": [`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`          "rgb(255, 99, 132)",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`          "rgb(75, 192, 192)",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`          "rgb(255, 205, 86)",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`          "rgb(201, 203, 207)",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`          "rgb(54, 162, 235)"`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        ]`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`      }`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`    ]`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`  }`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`}`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,"```")]),s(`
`),o(`span`,{class:`line`},[o(`span`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`:::`)])])]),o(`div`,{class:`vp-line-numbers`,"aria-hidden":`true`,style:{"counter-reset":`line-number 0`}},[o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`})])],-1)]]),_:1}),a(g,{title:`雷达图`},{content:t(()=>[a(h,{config:`eJy9k81Kw0AQx+99imW9KARJ0w9bj3rxDTyUHhKzqcGYLdtUECkIiigq2IM9KD30UJXSlh4Ei6hP0ybpWzi7pphgaQpCD7s7Ozsz/2F/zEkCIewclwneRJipusqwxF266qjg4s9ws1SNWBW4F/D47mzS7mEJ4XGj6Q5eueU1W/7zFbf8/pffbwnfR8N7uebWpFP3P5/E61vd7bVxkSsEGhXiiLrCgwK9X03elXtZ9x7OvW53NDwdDTvu/cC97U8eL0SjQXDQbiGbkVAmL6G8LKFcEuwsLPCl5UBURBumxSs7rEpCXk3dOygxWrX1bWpRJj6kpKmrCi+Qh6LJlCIheV1ZCytrlOmEhTMiCZHYMjVtZ2umTFxSVGXFMIw/MTv0iLAZ1ecEx/UeJNWm2fPxvN/E4VFygIIvwJPkmACPsgG2/A8+mTQUyAIaJQW9L8AnnLAwn5ikZfGJtjHlI84i7IIUpmXHpDafq2B+iUUOiS0mbYoQW6bNhz6E9Oerdk3d2YeHVKQ432uJWuIbidwvfg==`,title:`%E4%B8%80%E4%B8%AA%E9%9B%B7%E8%BE%BE%E5%9B%BE%E6%A1%88%E4%BE%8B`})]),code:t(()=>[...l[10]||=[o(`div`,{class:`language- line-numbers-mode`,"data-highlighter":`shiki`,"data-ext":``,style:{"--shiki-light":`#383A42`,"--shiki-dark":`#abb2bf`,"--shiki-light-bg":`#FAFAFA`,"--shiki-dark-bg":`#282c34`}},[o(`pre`,{class:`shiki shiki-themes one-light one-dark-pro vp-code`},[o(`code`,{class:`language-`},[o(`span`,{class:`line`},[o(`span`,null,`::: chartjs 一个雷达图案例`)]),s(`
`),o(`span`,{class:`line`},[o(`span`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,"```json")]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`{`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`  "type": "radar",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`  "data": {`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`    "labels": ["吃饭", "喝水", "睡觉", "设计", "编程", "骑车", "跑步"],`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`    "datasets": [`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`      {`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "label": "我的第一个数据集",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "data": [65, 59, 90, 81, 56, 55, 40],`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "fill": true,`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "backgroundColor": "rgba(255, 99, 132, 0.2)",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "borderColor": "rgb(255, 99, 132)",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "pointBackgroundColor": "rgb(255, 99, 132)",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "pointBorderColor": "#fff",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "pointHoverBackgroundColor": "#fff",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "pointHoverBorderColor": "rgb(255, 99, 132)"`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`      },`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`      {`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "label": "我的第二个数据集",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "data": [28, 48, 40, 19, 96, 27, 100],`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "fill": true,`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "backgroundColor": "rgba(54, 162, 235, 0.2)",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "borderColor": "rgb(54, 162, 235)",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "pointBackgroundColor": "rgb(54, 162, 235)",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "pointBorderColor": "#fff",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "pointHoverBackgroundColor": "#fff",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "pointHoverBorderColor": "rgb(54, 162, 235)"`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`      }`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`    ]`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`  },`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`  "options": {`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`    "elements": {`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`      "line": {`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "borderWidth": 3`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`      }`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`    }`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`  }`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`}`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,"```")]),s(`
`),o(`span`,{class:`line`},[o(`span`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`:::`)])])]),o(`div`,{class:`vp-line-numbers`,"aria-hidden":`true`,style:{"counter-reset":`line-number 0`}},[o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`})])],-1)]]),_:1}),a(g,{title:`散点图`},{content:t(()=>[a(h,{config:`eJxtULsOgjAU3fmKppMmaETDoKufYRgKNIRYKYGaSAyLg5sjk6O7cfWHMP6F95byMGFp2vO6t+dsEUJVkXK6ITQPmFI8ozaCIVMMQBSYV85VDshOI8QwmhXM5wIT6urxubzr6lXfnt/7VScZjclr3TqB0BNAM2dhE1rAbUHK3tHxLeuM053bHXfP3Zafg6ITeIPdfBbso0wek3ArhczwJ1nkT5YuWNdrmzir5ZQaeZPgwamnUZmqWCZYjKkKWhS8fwOCawzaausWccJZ07ZhUpnHmIasL5WSh/+peJZWaf0ALadm1Q==`,title:`%E4%B8%80%E4%B8%AA%E6%95%A3%E7%82%B9%E5%9B%BE%E6%A1%88%E4%BE%8B`})]),code:t(()=>[...l[11]||=[o(`div`,{class:`language- line-numbers-mode`,"data-highlighter":`shiki`,"data-ext":``,style:{"--shiki-light":`#383A42`,"--shiki-dark":`#abb2bf`,"--shiki-light-bg":`#FAFAFA`,"--shiki-dark-bg":`#282c34`}},[o(`pre`,{class:`shiki shiki-themes one-light one-dark-pro vp-code`},[o(`code`,{class:`language-`},[o(`span`,{class:`line`},[o(`span`,null,`::: chartjs 一个散点图案例`)]),s(`
`),o(`span`,{class:`line`},[o(`span`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,"```json")]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`{`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`  "type": "scatter",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`  "data": {`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`    "datasets": [`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`      {`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "label": "散点数据集",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "data": [`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`          { "x": -10, "y": 0 },`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`          { "x": 0, "y": 10 },`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`          { "x": 10, "y": 5 },`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`          { "x": 0.5, "y": 5.5 }`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        ],`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "backgroundColor": "rgb(255, 99, 132)"`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`      }`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`    ]`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`  },`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`  "options": {`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`    "scales": {`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`      "x": {`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "type": "linear",`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`        "position": "bottom"`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`      }`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`    }`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`  }`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`}`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,"```")]),s(`
`),o(`span`,{class:`line`},[o(`span`)]),s(`
`),o(`span`,{class:`line`},[o(`span`,null,`:::`)])])]),o(`div`,{class:`vp-line-numbers`,"aria-hidden":`true`,style:{"counter-reset":`line-number 0`}},[o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`}),o(`div`,{class:`line-number`})])],-1)]]),_:1}),l[14]||=o(`h2`,{id:`docs`,tabindex:`-1`},[o(`a`,{class:`header-anchor`,href:`#docs`},[o(`span`,null,`文档`)])],-1),l[15]||=o(`p`,null,[s(`相关详情，详见 `),o(`a`,{href:`https://www.chartjs.org/docs/latest/`,target:`_blank`,rel:`noopener noreferrer`},`Chart.js 文档`),s(`.`)],-1)])}var f=c(u,[[`render`,d]]);export{l as _pageData,f as default};