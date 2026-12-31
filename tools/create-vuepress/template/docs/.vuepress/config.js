import { defaultTheme } from '@vuepress/theme-default'
import { defineUserConfig } from 'vuepress'

export default defineUserConfig({
  lang: 'en-US',

  title: 'VuePress',
  description: 'My first VuePress Site',

  theme: defaultTheme({
    logo: 'https://vuepress.dev/images/hero.png',

    navbar: [
      { text: 'Home', link: '/' },
      { text: 'Get Started', link: '/get-started' },
    ],
  }),
})
