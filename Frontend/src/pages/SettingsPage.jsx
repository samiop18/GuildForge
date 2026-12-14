import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { useGuildForge } from '../context/GuildForgeContext';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';

const SETTINGS_SECTIONS = [
  { id: 'account', label: 'Account' },
  { id: 'profile', label: 'Profile' },
  { id: 'appearance', label: 'Appearance' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'privacy', label: 'Privacy' },
  { id: 'security', label: 'Security' },
];

function ToggleRow({ label, description, checked, onChange }) {
  return (
    <div className="rounded-xl bg-[#0B100D] border border-white/10 p-4 flex items-center justify-between gap-4">
      <div>
        <div className="text-sm font-medium text-[#F5F7F2]">{label}</div>
        {description && <div className="text-xs text-[#68736A] mt-0.5">{description}</div>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
          checked ? 'bg-[#C6F45B]' : 'bg-white/15'
        }`}
      >
        <span
          className={`block w-5 h-5 rounded-full bg-[#050907] transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsPage() {
  const navigate = useNavigate();
  const { userProfile, settings, updateUserProfile, updateSettings, addToast } = useGuildForge();

  const [activeSection, setActiveSection] = useState('account');
  const [accountForm, setAccountForm] = useState({
    fullName: userProfile.fullName,
    username: userProfile.username,
    email: settings.email,
  });
  const [profileForm, setProfileForm] = useState({
    intro: userProfile.intro,
    location: userProfile.location,
    primarySpecialization: userProfile.primarySpecialization,
    availability: userProfile.availability,
    collaborationPreferences: userProfile.collaborationPreferences,
  });
  const [localSettings, setLocalSettings] = useState(settings);
  const [errors, setErrors] = useState({});
  const [passwordNotice, setPasswordNotice] = useState(false);

  function handleSaveAccount(e) {
    e.preventDefault();
    const nextErrors = {};
    if (!accountForm.fullName.trim()) nextErrors.fullName = 'Full name is required.';
    if (!accountForm.username.trim()) nextErrors.username = 'Username is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(accountForm.email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const initials = accountForm.fullName
      .split(' ')
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    updateUserProfile({
      fullName: accountForm.fullName.trim(),
      username: accountForm.username.trim(),
      initials: initials || userProfile.initials,
    });
    updateSettings({ email: accountForm.email.trim() });
  }

  function handleSaveProfile(e) {
    e.preventDefault();
    updateUserProfile(profileForm);
  }

  function handleSavePreferences() {
    updateSettings(localSettings);
  }

  function handleResetPreferences() {
    setLocalSettings(settings);
    addToast('Reverted unsaved preference changes.', 'neutral');
  }

  return (
    <AppLayout pageTitle="Settings">
      <div className="space-y-6">
        <div>
          <h2
            className="text-2xl sm:text-3xl font-light text-[#F5F7F2]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Account &amp; <span className="text-[#C6F45B]">Preferences</span>
          </h2>
          <p className="text-sm text-[#A1AAA1] mt-1">
            Manage your demonstration account details, notifications, and privacy settings.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Settings Navigation */}
          <aside className="lg:col-span-3 forge-card rounded-2xl p-3 flex lg:flex-col gap-1 overflow-x-auto">
            {SETTINGS_SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveSection(sec.id)}
                className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm text-left whitespace-nowrap transition-colors cursor-pointer ${
                  activeSection === sec.id
                    ? 'bg-[#C6F45B]/15 text-[#C6F45B] font-medium border border-[#C6F45B]/30'
                    : 'text-[#A1AAA1] hover:text-[#F5F7F2] hover:bg-white/[0.04] border border-transparent'
                }`}
              >
                {sec.label}
              </button>
            ))}
          </aside>

          {/* Content Area */}
          <div className="lg:col-span-9 forge-card rounded-2xl p-6 sm:p-7">
            {activeSection === 'account' && (
              <form onSubmit={handleSaveAccount} className="space-y-5 max-w-xl">
                <div className="flex items-center gap-4 pb-4 border-b border-white/10">
                  <div className="w-14 h-14 rounded-2xl bg-[#151E17] border border-[#C6F45B]/40 flex items-center justify-center text-lg font-mono text-[#C6F45B]">
                    {userProfile.initials}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-[#F5F7F2]">Account Identity</div>
                    <div className="text-xs text-[#68736A]">
                      Persisted locally in your browser
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="set-name" className="block text-xs text-[#A1AAA1] mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="set-name"
                    type="text"
                    value={accountForm.fullName}
                    onChange={(e) => setAccountForm({ ...accountForm, fullName: e.target.value })}
                    className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3.5 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                  />
                  {errors.fullName && <p className="text-xs text-red-400 mt-1">{errors.fullName}</p>}
                </div>

                <div>
                  <label htmlFor="set-user" className="block text-xs text-[#A1AAA1] mb-1.5">
                    Username
                  </label>
                  <input
                    id="set-user"
                    type="text"
                    value={accountForm.username}
                    onChange={(e) => setAccountForm({ ...accountForm, username: e.target.value })}
                    className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3.5 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                  />
                  {errors.username && <p className="text-xs text-red-400 mt-1">{errors.username}</p>}
                </div>

                <div>
                  <label htmlFor="set-email" className="block text-xs text-[#A1AAA1] mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="set-email"
                    type="email"
                    value={accountForm.email}
                    onChange={(e) => setAccountForm({ ...accountForm, email: e.target.value })}
                    className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3.5 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                  />
                  {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
                </div>

                <div className="pt-2 flex gap-2.5">
                  <Button type="submit" variant="primary" size="sm">
                    Save Account
                  </Button>
                </div>
              </form>
            )}

            {activeSection === 'profile' && (
              <form onSubmit={handleSaveProfile} className="space-y-4 max-w-xl">
                <h3 className="text-base font-medium text-[#F5F7F2]">Profile Preferences</h3>

                <div>
                  <label htmlFor="sp-intro" className="block text-xs text-[#A1AAA1] mb-1.5">
                    Professional Introduction
                  </label>
                  <textarea
                    id="sp-intro"
                    rows={3}
                    value={profileForm.intro}
                    onChange={(e) => setProfileForm({ ...profileForm, intro: e.target.value })}
                    className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3.5 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="sp-loc" className="block text-xs text-[#A1AAA1] mb-1.5">
                      Location (Sample)
                    </label>
                    <input
                      id="sp-loc"
                      type="text"
                      value={profileForm.location}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, location: e.target.value })
                      }
                      className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="sp-avail" className="block text-xs text-[#A1AAA1] mb-1.5">
                      Availability
                    </label>
                    <select
                      id="sp-avail"
                      value={profileForm.availability}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, availability: e.target.value })
                      }
                      className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                    >
                      <option value="Available">Available</option>
                      <option value="Evenings & Weekends">Evenings &amp; Weekends</option>
                      <option value="Weekends Only">Weekends Only</option>
                      <option value="Busy">Busy</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="sp-spec" className="block text-xs text-[#A1AAA1] mb-1.5">
                    Technical Specialization
                  </label>
                  <input
                    id="sp-spec"
                    type="text"
                    value={profileForm.primarySpecialization}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, primarySpecialization: e.target.value })
                    }
                    className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="sp-collab" className="block text-xs text-[#A1AAA1] mb-1.5">
                    Collaboration Preferences
                  </label>
                  <input
                    id="sp-collab"
                    type="text"
                    value={profileForm.collaborationPreferences}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        collaborationPreferences: e.target.value,
                      })
                    }
                    className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                  />
                </div>

                <Button type="submit" variant="primary" size="sm">
                  Save Profile Preferences
                </Button>
              </form>
            )}

            {activeSection === 'appearance' && (
              <div className="space-y-5 max-w-xl">
                <h3 className="text-base font-medium text-[#F5F7F2]">Appearance</h3>
                <div className="rounded-xl bg-[#0B100D] border border-[#C6F45B]/40 p-4 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-[#F5F7F2]">
                      Lime Forge Dark Theme
                    </div>
                    <div className="text-xs text-[#A1AAA1] mt-0.5">
                      Default GuildForge high-contrast dark interface (#050907 + #C6F45B)
                    </div>
                  </div>
                  <Badge tone="lime">Active</Badge>
                </div>

                <ToggleRow
                  label="Compact Card Density"
                  description="Preference stored locally for workspace layouts."
                  checked={localSettings.compactDensity}
                  onChange={(val) =>
                    setLocalSettings((prev) => ({ ...prev, compactDensity: val }))
                  }
                />

                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={handleResetPreferences}>
                    Cancel
                  </Button>
                  <Button variant="primary" size="sm" onClick={handleSavePreferences}>
                    Save Appearance
                  </Button>
                </div>
              </div>
            )}

            {activeSection === 'notifications' && (
              <div className="space-y-4 max-w-xl">
                <h3 className="text-base font-medium text-[#F5F7F2]">Notification Preferences</h3>
                {[
                  { key: 'squadInvitations', label: 'Squad Invitations' },
                  { key: 'joinRequests', label: 'Join Requests' },
                  { key: 'projectUpdates', label: 'Project Updates' },
                  { key: 'taskAssignments', label: 'Task Assignments' },
                  { key: 'messages', label: 'Direct & Squad Messages' },
                  { key: 'hackathonUpdates', label: 'Hackathon Updates' },
                ].map((item) => (
                  <ToggleRow
                    key={item.key}
                    label={item.label}
                    checked={Boolean(localSettings.notifications?.[item.key])}
                    onChange={(val) =>
                      setLocalSettings((prev) => ({
                        ...prev,
                        notifications: { ...prev.notifications, [item.key]: val },
                      }))
                    }
                  />
                ))}
                <div className="flex gap-2 pt-2">
                  <Button variant="ghost" size="sm" onClick={handleResetPreferences}>
                    Cancel
                  </Button>
                  <Button variant="primary" size="sm" onClick={handleSavePreferences}>
                    Save Notification Settings
                  </Button>
                </div>
              </div>
            )}

            {activeSection === 'privacy' && (
              <div className="space-y-4 max-w-xl">
                <h3 className="text-base font-medium text-[#F5F7F2]">Privacy Controls (Demo)</h3>
                {[
                  { key: 'profileVisible', label: 'Public Profile Visibility' },
                  { key: 'skillMatrixVisible', label: 'Six-Dimensional Skill Matrix Visibility' },
                  { key: 'portfolioVisible', label: 'Portfolio Projects Visibility' },
                  { key: 'availabilityVisible', label: 'Availability Status Visibility' },
                ].map((item) => (
                  <ToggleRow
                    key={item.key}
                    label={item.label}
                    checked={Boolean(localSettings.privacy?.[item.key])}
                    onChange={(val) =>
                      setLocalSettings((prev) => ({
                        ...prev,
                        privacy: { ...prev.privacy, [item.key]: val },
                      }))
                    }
                  />
                ))}
                <div className="flex gap-2 pt-2">
                  <Button variant="ghost" size="sm" onClick={handleResetPreferences}>
                    Cancel
                  </Button>
                  <Button variant="primary" size="sm" onClick={handleSavePreferences}>
                    Save Privacy Settings
                  </Button>
                </div>
              </div>
            )}

            {activeSection === 'security' && (
              <div className="space-y-5 max-w-xl">
                <h3 className="text-base font-medium text-[#F5F7F2]">
                  Security &amp; Session (Visual Placeholder)
                </h3>

                <div className="rounded-xl bg-[#0B100D] border border-white/10 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-[#F5F7F2]">Password</div>
                      <div className="text-xs text-[#68736A]">
                        Frontend demonstration mode — no real credentials stored
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setPasswordNotice((prev) => !prev)}
                    >
                      Change Password
                    </Button>
                  </div>
                  {passwordNotice && (
                    <div className="text-xs text-[#C6F45B] bg-[#151E17] border border-[#C6F45B]/25 rounded-lg p-2.5">
                      Password updates will be enabled when backend authentication is connected.
                    </div>
                  )}
                </div>

                <div className="rounded-xl bg-[#0B100D] border border-white/10 p-4 space-y-2">
                  <div className="text-sm font-medium text-[#F5F7F2]">Active Sessions (Sample)</div>
                  <div className="flex items-center justify-between text-xs text-[#A1AAA1]">
                    <span>Current Browser Session · Local Preview</span>
                    <Badge tone="lime">Active</Badge>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10 flex justify-between items-center">
                  <span className="text-xs text-[#68736A]">Return to authentication screen</span>
                  <Button variant="outlineLime" size="sm" onClick={() => navigate('/login')}>
                    Sign Out (Demo)
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
