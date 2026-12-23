/**
 * Settings (TECH-06, DATA-03, UX-05). 0.31.0: areas instead of one long page – on the phone a list that leads to one area
 * each (`/einstellungen/<bereich>`), on wide screens list and area side by side. Changes save themselves
 * (components/settings/common.tsx); only profile, password and deletion have a button.
 */
import type { IconType } from 'react-icons';
import { LuBell, LuBookOpen, LuChevronRight, LuDatabase, LuInfo, LuPalette, LuSmartphone, LuSparkles, LuUser, LuUsers, LuVolume2 } from 'react-icons/lu';
import type { ReactElement } from 'react';
import { useApp, type Me } from '../app-context.ts';
import { InstallGuide } from '../components/InstallGuide.tsx';
import { PhoneAppCard } from '../components/PhoneAppCard.tsx';
import { AiSection } from '../components/settings/AiSection.tsx';
import { AboutSection, LearningSection, LookSection, ProfileSection } from '../components/settings/BasicSections.tsx';
import { DataSection } from '../components/settings/DataSection.tsx';
import { ReminderSection } from '../components/settings/ReminderSection.tsx';
import { Card, PageHeader } from '../components/ui.tsx';
import { UserAdmin } from '../components/UserAdmin.tsx';
import { VoiceSettings } from '../components/VoiceSettings.tsx';
import { useDocumentTitle, useWideScreen } from '../lib/hooks.ts';
import { Link } from '../lib/router.tsx';
import { getLang, t } from '../i18n/index.ts';

interface Area {
  id: string;
  label: string;
  hint: string;
  icon: IconType;
  /** background of the symbol – quiet Nordic colours, white symbol ≥ 4.5:1 */
  color: string;
  render: () => ReactElement;
  shown?: (me: Me) => boolean;
}

/** Order: what belongs to the person and to learning first, technical things at the end. */
export const AREAS: Area[] = [
  { id: 'profil', label: 'Profil', hint: 'Name, Ziel, Beruf, Interessen', icon: LuUser, color: '#4A6858', render: () => <ProfileSection /> },
  { id: 'lernen', label: 'Lernen', hint: 'Tagesziel, Lernzeit, Karteikarten, Einstufung', icon: LuBookOpen, color: '#9B2D20', render: () => <LearningSection /> },
  { id: 'erinnerungen', label: 'Erinnerungen', hint: 'Zur Lernzeit erinnern lassen', icon: LuBell, color: '#7D5A3C', render: () => <ReminderSection /> },
  { id: 'aussehen', label: 'Aussehen & Sprache', hint: 'Lernsprache, hell oder dunkel, Schrift, Jahreszeit', icon: LuPalette, color: '#27407A', render: () => <LookSection /> },
  { id: 'vorlesen', label: 'Vorlesen', hint: 'Stimmen und Aufnahmen', icon: LuVolume2, color: '#3D6A7D', render: () => <VoiceSettings /> },
  { id: 'ki', label: 'KI-Tutor', hint: 'Einrichten, Sprache, Korrekturen, Nutzung', icon: LuSparkles, color: '#5B4B8A', render: () => <AiSection /> },
  // PC version (1.1.0 again): the phone app from this PC and the accounts on it
  { id: 'handy', label: 'Handy-App', hint: 'Die App aufs Handy holen', icon: LuSmartphone, color: '#3F6B52', render: () => <PhoneAppCard />, shown: (me) => me.mode !== 'local' },
  // phone app in the browser (1.9.0): how to get it onto the home screen
  { id: 'installieren', label: 'Zum Home-Bildschirm', hint: 'Anleitung für iPhone und Android', icon: LuSmartphone, color: '#3F6B52', render: () => <Card><InstallGuide lang={getLang()} /></Card>, shown: (me) => me.mode === 'local' && document.documentElement.dataset.app === 'mobile' },
  { id: 'daten', label: 'Daten & Sicherung', hint: 'Backup, Wiederherstellen, Löschen', icon: LuDatabase, color: '#4B5A54', render: () => <DataSection /> },
  { id: 'benutzer', label: 'Benutzerverwaltung', hint: 'Konten auf diesem PC', icon: LuUsers, color: '#6B4A3A', render: () => <UserAdmin />, shown: (me) => Boolean(me.user.isAdmin) && me.mode !== 'local' },
  { id: 'info', label: 'Über die App', hint: 'Tour, Version, Datenschutz', icon: LuInfo, color: '#283B34', render: () => <AboutSection /> },
];

function AreaList({ areas, current }: { areas: Area[]; current: string | null }) {
  return (
    <Card as="div" className="settings-card" data-testid="settings-areas">
      <nav aria-label={t('Einstellungsbereiche')}>
        <ul className="divide-y divide-line dark:divide-night-line">
          {areas.map((a) => (
            <li key={a.id}>
              <Link to={`/einstellungen/${a.id}`} ariaCurrent={a.id === current} className="settings-link">
                <span className="settings-icon" style={{ background: a.color }} aria-hidden>
                  <a.icon className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{t(a.label)}</span>
                  <span className="block truncate text-xs text-forest-soft dark:text-night-muted">{t(a.hint)}</span>
                </span>
                <LuChevronRight className="h-4 w-4 shrink-0 text-forest-soft dark:text-night-muted" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </Card>
  );
}

export function SettingsPage({ section }: { section?: string }) {
  const { me } = useApp();
  const wide = useWideScreen();
  const areas = AREAS.filter((a) => a.shown?.(me) ?? true);
  // wide screens always show an area next to the list
  const area = areas.find((a) => a.id === section) ?? (wide ? areas[0] : undefined);
  useDocumentTitle(area && section ? area.label : 'Einstellungen');
  const content = area ? (
    <div key={area.id} className="min-w-0 space-y-5" data-testid={`settings-${area.id}`}>
      {area.render()}
    </div>
  ) : null;
  if (!wide) {
    return (
      <div className="mx-auto max-w-2xl">
        <PageHeader title={t(area ? area.label : 'Einstellungen')} />
        {content ?? <AreaList areas={areas} current={null} />}
      </div>
    );
  }
  return (
    <>
      <PageHeader title={t('Einstellungen')} />
      <div className="settings-grid">
        <div className="settings-nav">
          <AreaList areas={areas} current={area?.id ?? null} />
        </div>
        <section aria-label={t(area?.label ?? '')}>
          <h2 className="mb-4 text-2xl font-semibold">{t(area?.label ?? '')}</h2>
          {content}
        </section>
      </div>
    </>
  );
}
