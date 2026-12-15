import { useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { estaAutorizado } from '../config/accesos';

export interface EstadoAuth {
  usuario: User | null;     // solo se entrega si el correo está autorizado
  cargando: boolean;
  error: string;
  iniciarSesion: () => Promise<void>;
  cerrarSesion: () => Promise<void>;
}

const mensajeError = (code: string): string => {
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return '';
    case 'auth/operation-not-allowed':
      return 'El inicio de sesión con Google no está activado en Firebase (Authentication → Método de acceso → Google).';
    case 'auth/unauthorized-domain':
      return 'Este dominio no está autorizado en Firebase (Authentication → Configuración → Dominios autorizados).';
    case 'auth/network-request-failed':
      return 'Sin conexión a internet. Intente nuevamente.';
    default:
      return `No se pudo iniciar sesión (${code}).`;
  }
};

export function useAuth(): EstadoAuth {
  const [usuario, setUsuario] = useState<User | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(
    () =>
      onAuthStateChanged(auth, async (u) => {
        if (u && !estaAutorizado(u.email)) {
          setError(`La cuenta ${u.email} no tiene acceso. Use una cuenta autorizada.`);
          await signOut(auth);
          setUsuario(null);
        } else {
          setUsuario(u);
        }
        setCargando(false);
      }),
    [],
  );

  const iniciarSesion = async () => {
    setError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (e) {
      const code = (e as { code?: string }).code ?? 'desconocido';
      if (code === 'auth/popup-blocked') {
        await signInWithRedirect(auth, googleProvider);
        return;
      }
      setError(mensajeError(code));
    }
  };

  const cerrarSesion = async () => {
    setError('');
    await signOut(auth);
  };

  return { usuario, cargando, error, iniciarSesion, cerrarSesion };
}
