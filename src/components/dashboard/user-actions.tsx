'use client';

import { useState } from 'react';
import { Ellipsis, KeyRound, Monitor, Shield, Trash2, UserRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { authClient } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Modal } from '@/components/ui/modal';
import { Select } from '@/components/ui/select';
import { SessionList } from './session-list';

export type ManagedUser = {
  id: string;
  name: string;
  email: string;
  role?: string | null;
  banned?: boolean | null;
  createdAt: Date | string;
};

const actions = {
  role: 'Change role',
  password: 'Change password',
  suspend: 'Suspend & revoke',
  restore: 'Unsuspend user',
  delete: 'Delete user',
};

export function UserActions({ user, onChange }: { user: ManagedUser; onChange: () => void }) {
  const [action, setAction] = useState<keyof typeof actions | 'sessions'>();
  const [value, setValue] = useState('');
  const [pending, setPending] = useState(false);
  const userId = user.id;
  function close() {
    setAction(undefined);
    setValue('');
  }
  async function submit() {
    switch (action) {
      case 'role': {
        if (value !== 'player' && value !== 'provider' && value !== 'admin')
          throw new Error('Choose a role.');
        return authClient.admin.setRole({
          userId,
          role: value,
        });
      }
      case 'password':
        if (value.length < 8) throw new Error('Use at least 8 characters.');
        return authClient.admin.setUserPassword({ userId, newPassword: value });
      case 'suspend':
        if (!value.trim()) throw new Error('Add a reason for suspension.');
        return authClient.admin.banUser({ userId, banReason: value.trim() });
      case 'restore':
        return authClient.admin.unbanUser({ userId });
      case 'delete':
        return authClient.admin.removeUser({ userId });
      default:
        throw new Error('Choose an action.');
    }
  }
  async function confirm() {
    if (pending) return;
    setPending(true);
    try {
      const { error } = await submit();
      if (error) throw new Error(error.message || 'Unable to update user.');
      toast.success(action === 'delete' ? 'User deleted.' : 'Account updated.');
      close();
      onChange();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Action failed.');
    } finally {
      setPending(false);
    }
  }
  const title = user.name + ' · ' + user.email;
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="secondary" size="icon" aria-label={'Actions for ' + user.name} />
          }
        >
          <Ellipsis size={17} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            onClick={() => {
              setValue(user.role === 'user' ? 'player' : (user.role ?? 'player'));
              setAction('role');
            }}
          >
            <Shield />
            {actions.role}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setAction('password')}>
            <KeyRound />
            {actions.password}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setAction('sessions')}>
            <Monitor />
            Sessions & revoke
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setAction(user.banned ? 'restore' : 'suspend')}>
            <UserRound />
            {user.banned ? actions.restore : actions.suspend}
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onClick={() => setAction('delete')}>
            <Trash2 />
            {actions.delete}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {action === 'sessions' ? (
        <Modal open title="Session details" description={title} onClose={close}>
          <SessionList userId={user.id} />
        </Modal>
      ) : (
        action && (
          <ConfirmDialog
            open
            title={actions[action]}
            description={title}
            confirmLabel={actions[action]}
            pending={pending}
            variant={action === 'delete' || action === 'suspend' ? 'danger' : 'default'}
            onClose={close}
            onConfirm={confirm}
          >
            {action === 'role' && (
              <Label>
                Role
                <Select value={value} className="mt-2" onChange={(e) => setValue(e.target.value)}>
                  <option value="player">Player</option>
                  <option value="provider">Provider</option>
                  <option value="admin">Admin</option>
                </Select>
              </Label>
            )}
            {action === 'password' && (
              <Label>
                New temporary password
                <Input
                  type="password"
                  autoComplete="new-password"
                  className="mt-2"
                  required
                  minLength={8}
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                />
              </Label>
            )}
            {action === 'suspend' && (
              <Label>
                Suspension reason · All sessions will be revoked
                <Input
                  required
                  className="mt-2"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                />
              </Label>
            )}
            {action === 'restore' && <p>This user will regain access to CourtSide.</p>}
            {action === 'delete' && (
              <p>This permanently deletes the account and cannot be undone.</p>
            )}
          </ConfirmDialog>
        )
      )}
    </>
  );
}
