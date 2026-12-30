import App from '@/components/App';
import { serverLang } from '@/lib/serverLang';
import { todayInZurich } from '@/lib/dates';

export default async function Page() {
  return <App initialLang={await serverLang()} today={todayInZurich()} />;
}
