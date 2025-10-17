import { ReactNode } from 'react';
import { auth, logout } from '../actions';
import { redirect } from 'next/navigation';
import styles from '../page.module.css';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const subject = await auth();

  if (!subject) {
    redirect('/login');
  }
  
  return (
    <div>
      <header className={styles.adminHeader}>
        <h1>Panel de Administración</h1>
        <form action={logout}>
          <button type="submit" className={styles.logoutButton}>Cerrar Sesión</button>
        </form>
      </header>
      {children}
    </div>
  );
}
