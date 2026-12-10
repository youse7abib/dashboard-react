import { useMemo, useRef, useState } from 'react';
import { Database, Download, KeyRound, Palette, RotateCcw, Upload, UserRound } from 'lucide-react';
import { useAppData } from '../state/app-data';
import { useAuth } from '../state/auth';
import { useTheme, type Density, type Theme } from '../state/theme';
import { useConfirm, useToast } from '../state/feedback';
import { Button } from '../components/ui/Button';
import { Card, CardHead } from '../components/ui/Card';
import { Field, Input, Select } from '../components/ui/Field';
import { downloadJson, validateData } from '../lib/storage';
import { num } from '../lib/format';
import type { Profile } from '../lib/types';

const TIMEZONES = [
  'Africa/Cairo',
  'Europe/London',
  'Europe/Berlin',
  'Europe/Lisbon',
  'America/New_York',
  'Asia/Dubai',
  'Asia/Riyadh',
  'Asia/Kolkata',
];

export const SettingsPage = () => {
  const { data, updateProfile, replaceData, resetDemoData } = useAppData();
  const { changePassword } = useAuth();
  const { theme, setTheme, density, setDensity } = useTheme();
  const toast = useToast();
  const confirm = useConfirm();
  const fileRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<Profile>(
    data?.profile ?? { name: '', email: '', role: '', company: '', timezone: 'Africa/Cairo' },
  );
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const storageSize = useMemo(() => {
    const bytes = new Blob([JSON.stringify(data)]).size;
    return bytes > 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
  }, [data]);

  const dirty = JSON.stringify(profile) !== JSON.stringify(data?.profile);

  const saveProfile = () => {
    const errors: Record<string, string> = {};
    if (profile.name.trim().length < 2) errors.name = 'Enter a name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(profile.email.trim())) errors.email = 'Enter a valid email address.';
    setProfileErrors(errors);
    if (Object.keys(errors).length > 0) return;
    updateProfile({
      ...profile,
      name: profile.name.trim(),
      email: profile.email.trim(),
      company: profile.company.trim(),
      role: profile.role.trim(),
    });
    toast({ title: 'Profile saved', variant: 'success' });
  };

  const submitPassword = () => {
    setPasswordError(null);
    if (newPassword !== confirmPassword) {
      setPasswordError('The two new passwords do not match.');
      return;
    }
    try {
      changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast({ title: 'Password updated', description: 'Use it the next time you sign in.', variant: 'success' });
    } catch (cause) {
      setPasswordError(cause instanceof Error ? cause.message : 'The password could not be changed.');
    }
  };

  const importFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = validateData(JSON.parse(String(reader.result)));
        replaceData(parsed);
        setProfile(parsed.profile);
        toast({
          title: 'Workspace imported',
          description: `${num(parsed.products.length)} products, ${num(parsed.clients.length)} clients, ${num(parsed.orders.length)} orders.`,
          variant: 'success',
        });
      } catch (cause) {
        toast({
          title: 'Import failed',
          description: cause instanceof Error ? cause.message : 'The file could not be read.',
          variant: 'error',
        });
      }
    };
    reader.readAsText(file);
  };

  const reset = async () => {
    const ok = await confirm({
      title: 'Reset to demo data?',
      description: 'Everything you added or edited in this browser is replaced by the original sample workspace.',
      confirmLabel: 'Reset workspace',
      danger: true,
    });
    if (!ok) return;
    resetDemoData();
    toast({ title: 'Workspace reset', description: 'The sample data is back.', variant: 'success' });
  };

  const set = (key: keyof Profile) => (value: string) =>
    setProfile((current) => ({ ...current, [key]: value }));

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h2 className="page-title">Settings</h2>
          <p className="page-sub">Profile, appearance, local data and the password used to sign in here.</p>
        </div>
      </div>

      <div className="settings-grid">
        <Card>
          <CardHead title="Profile" subtitle="Shown in the sidebar and on posts you write." />
          <div className="form-grid">
            <Field label="Name" htmlFor="profile-name" error={profileErrors.name}>
              <Input
                id="profile-name"
                value={profile.name}
                onChange={(event) => set('name')(event.target.value)}
                invalid={Boolean(profileErrors.name)}
              />
            </Field>
            <Field label="Role" htmlFor="profile-role">
              <Input id="profile-role" value={profile.role} onChange={(event) => set('role')(event.target.value)} />
            </Field>
            <Field label="Email" htmlFor="profile-email" error={profileErrors.email}>
              <Input
                id="profile-email"
                type="email"
                value={profile.email}
                onChange={(event) => set('email')(event.target.value)}
                invalid={Boolean(profileErrors.email)}
              />
            </Field>
            <Field label="Company" htmlFor="profile-company">
              <Input
                id="profile-company"
                value={profile.company}
                onChange={(event) => set('company')(event.target.value)}
              />
            </Field>
            <Field label="Timezone" htmlFor="profile-timezone">
              <Select
                id="profile-timezone"
                value={profile.timezone}
                onChange={(event) => set('timezone')(event.target.value)}
              >
                {TIMEZONES.map((zone) => (
                  <option key={zone} value={zone}>
                    {zone}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="form-actions span-2">
              <Button variant="primary" onClick={saveProfile} disabled={!dirty}>
                Save profile
              </Button>
              {dirty ? (
                <Button variant="ghost" onClick={() => setProfile(data!.profile)}>
                  Discard
                </Button>
              ) : null}
            </div>
          </div>
        </Card>

        <Card>
          <CardHead title="Appearance" subtitle="Both themes use the same tokens, so nothing breaks between them." />
          <div className="setting-row">
            <div className="setting-copy">
              <span className="setting-title">
                <Palette size={16} /> Theme
              </span>
              <span className="setting-desc">Dark is the default. The choice is saved on this device.</span>
            </div>
            <div className="segmented">
              {(['dark', 'light'] as Theme[]).map((option) => (
                <button
                  key={option}
                  className={`seg-btn${theme === option ? ' seg-btn-active' : ''}`}
                  onClick={() => setTheme(option)}
                >
                  {option === 'dark' ? 'Dark' : 'Light'}
                </button>
              ))}
            </div>
          </div>
          <div className="setting-row">
            <div className="setting-copy">
              <span className="setting-title">
                <Database size={16} /> Table density
              </span>
              <span className="setting-desc">Compact fits more rows on screen.</span>
            </div>
            <div className="segmented">
              {(['comfortable', 'compact'] as Density[]).map((option) => (
                <button
                  key={option}
                  className={`seg-btn${density === option ? ' seg-btn-active' : ''}`}
                  onClick={() => setDensity(option)}
                >
                  {option === 'comfortable' ? 'Comfortable' : 'Compact'}
                </button>
              ))}
            </div>
          </div>
        </Card>

        <Card>
          <CardHead title="Data" subtitle={`${storageSize} stored in this browser.`} />
          <div className="setting-row">
            <div className="setting-copy">
              <span className="setting-title">
                <Download size={16} /> Export
              </span>
              <span className="setting-desc">A single JSON file with every table and the profile.</span>
            </div>
            <Button
              icon={<Download size={15} />}
              onClick={() => {
                downloadJson(data, 'meridian-workspace.json');
                toast({ title: 'Export started', description: 'meridian-workspace.json', variant: 'success' });
              }}
            >
              Download
            </Button>
          </div>
          <div className="setting-row">
            <div className="setting-copy">
              <span className="setting-title">
                <Upload size={16} /> Import
              </span>
              <span className="setting-desc">Replaces the workspace with a file exported from here.</span>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="visually-hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) importFile(file);
                event.target.value = '';
              }}
            />
            <Button icon={<Upload size={15} />} onClick={() => fileRef.current?.click()}>
              Choose file
            </Button>
          </div>
          <div className="setting-row">
            <div className="setting-copy">
              <span className="setting-title">
                <RotateCcw size={16} /> Reset
              </span>
              <span className="setting-desc">Restore the original sample workspace.</span>
            </div>
            <Button variant="danger" onClick={reset}>
              Reset data
            </Button>
          </div>
        </Card>

        <Card>
          <CardHead title="Password" subtitle="Only guards this browser session. There is no server behind it." />
          <div className="form-grid">
            <Field label="Current password" htmlFor="current-password" className="span-2">
              <Input
                id="current-password"
                type="password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                autoComplete="current-password"
              />
            </Field>
            <Field label="New password" htmlFor="new-password" hint="At least 6 characters.">
              <Input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                autoComplete="new-password"
              />
            </Field>
            <Field label="Repeat new password" htmlFor="confirm-password" error={passwordError ?? undefined}>
              <Input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                autoComplete="new-password"
                invalid={Boolean(passwordError)}
              />
            </Field>
            <div className="form-actions span-2">
              <Button
                variant="primary"
                icon={<KeyRound size={15} />}
                onClick={submitPassword}
                disabled={!currentPassword || !newPassword || !confirmPassword}
              >
                Update password
              </Button>
            </div>
          </div>
        </Card>

        <Card className="settings-about">
          <CardHead title="About" subtitle="Meridian 1.0.0" />
          <ul className="about-list">
            <li>
              <UserRound size={15} /> React, TypeScript and Vite, with Recharts for the charts.
            </li>
            <li>
              <Database size={15} /> Records live in this browser only, keyed as meridian.data.v1.
            </li>
            <li>
              <KeyRound size={15} /> Sign in with admin / admin, then change the password above.
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
};
