import type { ReactNode } from 'react';
import { Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { getAppMode } from '@/src/lib/mode';
import { useAuthStore } from '@/src/store/authStore';
import { useToastStore } from '@/src/store/toastStore';
import type { AuthRole } from '@/src/types/domain';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { SectionLabel } from '@/src/components/ui/SectionLabel';

interface ProtectedRouteProps {
  requiredRole?: AuthRole;
  title?: string;
  children: ReactNode;
}

export function ProtectedRoute({
  requiredRole = 'customer',
  title = 'Mi cuenta',
  children,
}: ProtectedRouteProps) {
  const user = useAuthStore((state) => state.user);
  const loginAsDemoCustomer = useAuthStore((state) => state.loginAsDemoCustomer);
  const loginAsDemoAdmin = useAuthStore((state) => state.loginAsDemoAdmin);
  const logout = useAuthStore((state) => state.logout);
  const showToast = useToastStore((state) => state.showToast);

  const isLocalMode = getAppMode() === 'local';
  const hasAccess =
    user !== null && (requiredRole === 'customer' || user.role === requiredRole);

  if (!hasAccess) {
    return (
      <section className="bg-base py-14 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8">
          <div className="mx-auto max-w-xl space-y-6">
            <SectionLabel
              index={requiredRole === 'admin' ? 'ADM' : '06'}
              label="Acceso de demostración"
            />
            <h1
              className="font-display font-semibold text-ink"
              style={{ fontSize: 'var(--text-h2)' }}
            >
              {title}
            </h1>

            <Card tone="lila" className="p-7 sm:p-9 space-y-5">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-surface text-primary shadow-sm">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>

              {user && user.role !== requiredRole ? (
                <div className="space-y-3">
                  <h2 className="font-display text-xl font-semibold text-ink">
                    Esta vista requiere rol de administrador demo
                  </h2>
                  <p className="text-sm text-ink-soft leading-relaxed">
                    Actualmente iniciaste sesión como <strong>{user.name}</strong> ({user.label}). Puedes cambiar a la sesión de administrador demo o volver a tu cuenta.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <h2 className="font-display text-xl font-semibold text-ink">
                    Elige un perfil demo para entrar sin contraseñas
                  </h2>
                  <p className="text-sm text-ink-soft leading-relaxed">
                    En modo local puedes probar las fichas de mascotas, pedidos, reservas de baño y vistas protegidas con un clic.
                  </p>
                </div>
              )}

              {isLocalMode ? (
                <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-1">
                  {requiredRole === 'customer' ? (
                    <Button
                      size="lg"
                      onClick={() => {
                        const logged = loginAsDemoCustomer();
                        if (logged) {
                          showToast(`Sesión iniciada como ${logged.name}`, 'success');
                        }
                      }}
                    >
                      <UserCheck className="h-4 w-4" aria-hidden="true" />
                      Entrar como cliente demo
                    </Button>
                  ) : null}

                  <Button
                    variant={requiredRole === 'admin' ? 'primary' : 'outline'}
                    size={requiredRole === 'admin' ? 'lg' : 'md'}
                    onClick={() => {
                      const logged = loginAsDemoAdmin();
                      if (logged) {
                        showToast(`Sesión iniciada como ${logged.name}`, 'success');
                      }
                    }}
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    Entrar como administrador demo
                  </Button>

                  {user ? (
                    <Button variant="ghost" onClick={logout}>
                      Cerrar sesión actual
                    </Button>
                  ) : null}
                </div>
              ) : (
                <p className="text-sm text-ink-soft">
                  El acceso de demostración local no está habilitado en este modo.
                </p>
              )}
            </Card>
          </div>
        </div>
      </section>
    );
  }

  return <>{children}</>;
}
