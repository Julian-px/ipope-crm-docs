// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

import netlify from '@astrojs/netlify';

export default defineConfig({
  integrations: [
      starlight({
          title: 'iPope CRM',
          social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/withastro/starlight' }],
          sidebar: [
              {
                  label: 'Documentación',
                  autogenerate: { directory: 'guia' },
              },
          ],
      }),
	],

  adapter: netlify(),
});