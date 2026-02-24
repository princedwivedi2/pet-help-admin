import { useState } from 'react';
import Card from '../../components/common/Card/Card';
import FormInput from '../../components/common/FormInput/FormInput';
import Button from '../../components/common/Button/Button';
import { useAuth } from '../../hooks/useAuth';
import styles from './Settings.module.css';

export default function Settings() {
  const { user, refreshUser } = useAuth();
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    password: '',
    password_confirmation: '',
  });
  const [saveLoading, setSaveLoading] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [pwMsg, setPwMsg] = useState('');

  const handleProfileChange = (e) => {
    setProfileForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePasswordChange = (e) => {
    setPasswordForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaveLoading(true);
    setProfileMsg('');
    try {
      const authServiceMod = (await import('../../services/authService')).default;
      await authServiceMod.updateProfile(profileForm);
      setProfileMsg('Profile updated successfully.');
      refreshUser();
    } catch {
      setProfileMsg('Failed to update profile.');
    } finally {
      setSaveLoading(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (passwordForm.password !== passwordForm.password_confirmation) {
      setPwMsg('Passwords do not match.');
      return;
    }
    setPwLoading(true);
    setPwMsg('');
    try {
      const authServiceMod = (await import('../../services/authService')).default;
      await authServiceMod.changePassword(passwordForm);
      setPwMsg('Password changed successfully.');
      setPasswordForm({ current_password: '', password: '', password_confirmation: '' });
    } catch {
      setPwMsg('Failed to change password.');
    } finally {
      setPwLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.section}>
        <Card title="Profile Information">
          <form onSubmit={handleProfileSave} className={styles.form}>
            <FormInput
              label="Name"
              name="name"
              value={profileForm.name}
              onChange={handleProfileChange}
              required
            />
            <FormInput
              type="email"
              label="Email"
              name="email"
              value={profileForm.email}
              onChange={handleProfileChange}
              disabled
            />
            {profileMsg && (
              <p className={profileMsg.includes('Failed') ? styles.error : styles.success}>
                {profileMsg}
              </p>
            )}
            <div className={styles.formActions}>
              <Button type="submit" variant="primary" loading={saveLoading}>
                Save Changes
              </Button>
            </div>
          </form>
        </Card>
      </div>

      <div className={styles.section}>
        <Card title="Change Password">
          <form onSubmit={handlePasswordSave} className={styles.form}>
            <FormInput
              type="password"
              label="Current Password"
              name="current_password"
              value={passwordForm.current_password}
              onChange={handlePasswordChange}
              required
            />
            <FormInput
              type="password"
              label="New Password"
              name="password"
              value={passwordForm.password}
              onChange={handlePasswordChange}
              required
            />
            <FormInput
              type="password"
              label="Confirm New Password"
              name="password_confirmation"
              value={passwordForm.password_confirmation}
              onChange={handlePasswordChange}
              required
            />
            {pwMsg && (
              <p className={pwMsg.includes('Failed') || pwMsg.includes('match') ? styles.error : styles.success}>
                {pwMsg}
              </p>
            )}
            <div className={styles.formActions}>
              <Button type="submit" variant="primary" loading={pwLoading}>
                Change Password
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
