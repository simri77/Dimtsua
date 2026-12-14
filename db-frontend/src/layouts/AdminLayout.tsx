import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAdminSession, useApplications, useLogoutMutation } from '../api/hooks';
import { setAppLanguage } from '../i18n';

export function AdminLayout() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { data: user } = useAdminSession();
  const logoutMutation = useLogoutMutation();
  const { data: pendingApplications } = useApplications({ status: 'pending', page: 1, limit: 1 });

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    navigate('/login');
  };

  const handleLanguageChange = (lang: 'am' | 'om' | 'en') => {
    setAppLanguage(lang);
  };

  const navItems: { path: string; key: string; badge?: number }[] = [
    { path: '/', key: 'nav.dashboard' },
    { path: '/organizations', key: 'nav.organizations' },
    { path: '/applications', key: 'nav.applications', badge: pendingApplications?.pagination.total },
    { path: '/stories', key: 'nav.stories' },
    { path: '/questions', key: 'nav.questions' },
    { path: '/materials', key: 'nav.materials' },
    { path: '/safety-reports', key: 'nav.safetyReports' },
    { path: '/users', key: 'nav.users' },
    { path: '/audit-logs', key: 'nav.auditLogs' },
    { path: '/metrics', key: 'nav.metrics' },
  ];

  return (
    <div className="min-h-screen bg-bg">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <h1 className="text-xl font-bold text-primary">
                {t('brand.title')} <span className="text-sm font-normal text-fg-secondary">| {t('brand.subtitle')}</span>
              </h1>
            </div>
            <div className="flex items-center gap-4">
              {/* Language selector */}
              <select
                value={localStorage.getItem('hv_admin_lang') || 'am'}
                onChange={(e) => handleLanguageChange(e.target.value as 'am' | 'om' | 'en')}
                className="hv-input py-1.5 px-2 text-sm w-24"
              >
                <option value="am">አማርኛ</option>
                <option value="om">Afaan Oromoo</option>
                <option value="en">English</option>
              </select>
              <span className="text-sm text-fg-secondary">{user?.name}</span>
              <button onClick={handleLogout} className="hv-btn-ghost text-sm">
                {t('nav.logout')}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-6">
          {/* Sidebar */}
          <aside className="w-64 flex-shrink-0">
            <nav className="hv-card">
              <ul className="space-y-1">
                {navItems.map((item) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <li key={item.path}>
                      <Link
                        to={item.path}
                        className={`block px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-primary text-on-primary'
                            : 'text-fg-secondary hover:bg-surface hover:text-fg'
                        }`}
                      >
                        <span className="flex items-center justify-between gap-2">
                          {t(item.key)}
                          {item.badge ? (
                            <span
                              className="inline-flex min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 py-0.5 text-xs font-semibold text-white"
                              aria-label={`${item.badge} ${t('applications.pendingCount')}`}
                            >
                              {item.badge}
                            </span>
                          ) : null}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </aside>

          {/* Main content */}
          <main className="flex-1 min-w-0">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
