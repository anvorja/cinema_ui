// src/pages/ResetPasswordPage.tsx
// Se abre desde el correo de auth: /reset-password?token=<código de un solo uso, válido 30 minutos>.
import { useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { PremiumButton } from '../components/common';
import { LoginModal } from '../components/auth/LoginModal';
import { authService, getErrorMessage } from '../services/api';

// Las mismas reglas que comprueba auth-service.
const RULES: [string, RegExp][] = [
  ['8 caracteres o más', /.{8,}/],
  ['Una letra mayúscula', /[A-Z]/],
  ['Un número', /[0-9]/],
  ['Un carácter especial, como ! o #', /[!@#$%^&*()\-_=+[\]{};:'",.<>?/\\|`~]/],
];

const Shell = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-[70vh] items-center justify-center px-4 py-10">
    <div className="w-full max-w-md border border-board-line2 bg-board-panel p-6 sm:p-8">{children}</div>
  </div>
);

const ResetPasswordPage = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get('token');
  const [password, setPassword] = useState('');
  const [repeated, setRepeated] = useState('');
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!RULES.every(([, rule]) => rule.test(password))) return setError('La contraseña no cumple todos los requisitos.');
    if (password !== repeated) return setError('Las contraseñas no coinciden.');
    setError('');
    setSaving(true);
    try {
      await authService.resetPassword(token, password);
      setDone(true);
    } catch (failure) {
      setError(getErrorMessage(failure));
    } finally {
      setSaving(false);
    }
  };

  if (done) {
    return (
      <Shell>
        <div className="text-center" role="status">
          <CheckCircleIcon className="mx-auto mb-4 h-16 w-16 text-board-okink" />
          <h1 className="mb-2 font-board text-3xl font-bold tracking-wide uppercase">Contraseña cambiada</h1>
          <p className="mb-6 text-board-ink2">Ya puedes entrar con tu nueva contraseña.</p>
          <PremiumButton onClick={() => setLoginOpen(true)}>Iniciar sesión</PremiumButton>
        </div>
        <LoginModal isOpen={loginOpen} onClose={() => navigate('/')} onSwitchToRegister={() => navigate('/')} />
      </Shell>
    );
  }

  if (!token) {
    return (
      <Shell>
        <div className="text-center">
          <ExclamationTriangleIcon className="mx-auto mb-4 h-16 w-16 text-board-amberink" />
          <h1 className="mb-2 font-board text-3xl font-bold tracking-wide uppercase">El enlace está incompleto</h1>
          <p className="mb-6 text-board-ink2">Ábrelo de nuevo desde el correo que te enviamos.</p>
          <PremiumButton onClick={() => navigate('/')}>Ir a la cartelera</PremiumButton>
        </div>
      </Shell>
    );
  }

  const field = (id: string, label: string, value: string, change: (value: string) => void) => (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-board-ink2">{label}</label>
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={(event) => change(event.target.value)}
        autoComplete="new-password"
        aria-describedby={error ? 'reset-error' : undefined}
        required
        className="h-12 w-full rounded-[3px] border px-3 text-base"
      />
    </div>
  );

  return (
    <Shell>
      <h1 className="mb-2 font-board text-3xl font-bold tracking-wide uppercase">Crea una contraseña nueva</h1>
      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        {field('new-password', 'Nueva contraseña', password, setPassword)}
        <ul className="space-y-1 text-sm">
          {RULES.map(([text, rule]) => {
            const met = rule.test(password);
            return (
              <li key={text} className={met ? 'text-board-okink' : 'text-board-mute'}>
                <span aria-hidden="true" className="mr-2 inline-block w-3">{met ? '✓' : '·'}</span>
                {text}
                <span className="sr-only">{met ? ' (cumplido)' : ' (pendiente)'}</span>
              </li>
            );
          })}
        </ul>
        {field('repeat-password', 'Repite la contraseña', repeated, setRepeated)}
        <label className="flex min-h-[44px] items-center gap-3 text-sm text-board-ink2">
          <input type="checkbox" checked={visible} onChange={(event) => setVisible(event.target.checked)} className="h-4 w-4" />
          Mostrar contraseñas
        </label>
        {error && <p id="reset-error" role="alert" className="text-sm text-board-alarmink">{error}</p>}
        <PremiumButton type="submit" disabled={saving} className="w-full">
          {saving ? 'Guardando…' : 'Guardar contraseña'}
        </PremiumButton>
      </form>
    </Shell>
  );
};

export default ResetPasswordPage;
