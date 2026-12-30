import '@fontsource-variable/schibsted-grotesk/wght.css';
import '@fontsource-variable/source-serif-4/wght.css';
// A browser only loads the alphabets it really shows.
import '@fontsource-variable/onest/wght.css';
import '@fontsource-variable/noto-sans-arabic/wght.css';
import '@fontsource-variable/noto-sans-ethiopic/wght.css';
import './globals.css';
import { serverLang } from '@/lib/serverLang';
import { dirOf, htmlLang } from '@/lib/i18n';

export const metadata = {
  title: 'SwissAssist',
  description: 'Understand Swiss official letters in your own language, with checked quotes and real offices.',
};
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#ffffff' };

export default async function RootLayout({ children }) {
  const lang = await serverLang();
  return (
    <html lang={htmlLang(lang)} dir={dirOf(lang)}>
      <body>{children}</body>
    </html>
  );
}
