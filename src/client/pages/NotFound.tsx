import { course } from '../../course/current.ts';
import { LuCompass } from 'react-icons/lu';
import { Button, EmptyState } from '../components/ui.tsx';
import { navigate } from '../lib/router.tsx';
import { t } from '../i18n/index.ts';

export function NotFoundPage() {
  return (
    <EmptyState icon={LuCompass} title={t("Seite nicht gefunden")} action={<Button onClick={() => navigate('/')}>{t("Zur Übersicht")}</Button>}>
      <span lang={course().tag}>{course().praise.sorry}</span>{t(" Diese Seite gibt es nicht.")}</EmptyState>
  );
}
