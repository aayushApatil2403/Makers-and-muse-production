import React, { useEffect, useRef, useState } from 'react';
import RouteMetadata from './components/RouteMetadata';
import Notifications from './components/common/Notifications';
const FinancePage = React.lazy(() => import('./pages/admin/FinancePage'));
const PaymentsPage = React.lazy(() => import('./pages/admin/PaymentsPage'));
import {
  BrowserRouter,
  Link,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { StoreProvider } from './context/StoreContext';
import { CookieProvider } from './context/CookieContext';
import Toast from './components/common/Toast';
import CookieConsent from './components/common/CookieConsent';
import BrandLoader from './components/common/BrandLoader';
import ProtectedRoute from './routes/ProtectedRoute';

// Layouts
import CustomerLayout from './layouts/CustomerLayout';
import ArtistLayout from './layouts/ArtistLayout';
import AdminLayout from './layouts/AdminLayout';

// Customer Pages
const HomePage = React.lazy(() => import('./pages/customer/HomePage'));
const ExplorePage = React.lazy(() => import('./pages/customer/ExplorePage'));
const ProductDetailsPage = React.lazy(
  () => import('./pages/customer/ProductDetailsPage'),
);
const ArtistsPage = React.lazy(() => import('./pages/customer/ArtistsPage'));
const ArtistProfilePage = React.lazy(
  () => import('./pages/customer/ArtistProfilePage'),
);
const WishlistPage = React.lazy(() => import('./pages/customer/WishlistPage'));
const MoodboardPage = React.lazy(
  () => import('./pages/customer/MoodboardPage'),
);
const GiftBoxBuilderPage = React.lazy(
  () => import('./pages/customer/GiftBoxBuilderPage'),
);
const CartPage = React.lazy(() => import('./pages/customer/CartPage'));
const CheckoutPage = React.lazy(() => import('./pages/customer/CheckoutPage'));
const OrdersPage = React.lazy(() => import('./pages/customer/OrdersPage'));
const AccountPage = React.lazy(() => import('./pages/customer/AccountPage'));
const AboutPage = React.lazy(() => import('./pages/customer/AboutPage'));

// Auth Pages
const LoginPage = React.lazy(() => import('./pages/auth/LoginPage'));
const SignupPage = React.lazy(() => import('./pages/auth/SignupPage'));

// Artist Pages
const ArtistDashboardPage = React.lazy(
  () => import('./pages/artist/ArtistDashboardPage'),
);
const ArtistProductsPage = React.lazy(
  () => import('./pages/artist/ArtistProductsPage'),
);
const ArtistProductFormPage = React.lazy(
  () => import('./pages/artist/ArtistProductFormPage'),
);
const ArtistOrdersPage = React.lazy(
  () => import('./pages/artist/ArtistOrdersPage'),
);
const ArtistCustomRequestsPage = React.lazy(
  () => import('./pages/artist/ArtistCustomRequestsPage'),
);
const ArtistEarningsPage = React.lazy(
  () => import('./pages/artist/ArtistEarningsPage'),
);
const ArtistProfileEditPage = React.lazy(() =>
  import('./pages/artist/ArtistProfilePages').then((module) => ({
    default: module.ArtistProfileEditPage,
  })),
);
const ArtistVerificationPage = React.lazy(() =>
  import('./pages/artist/ArtistProfilePages').then((module) => ({
    default: module.ArtistVerificationPage,
  })),
);
const ArtistSimplePage = React.lazy(() =>
  import('./pages/artist/ArtistProfilePages').then((module) => ({
    default: module.ArtistSimplePage,
  })),
);

// Admin Pages
const AdminDashboardPage = React.lazy(
  () => import('./pages/admin/AdminDashboardPage'),
);
const AdminChatPage = React.lazy(() => import('./pages/admin/AdminChatPage'));
const AdminCustomersPage = React.lazy(() =>
  import('./pages/admin/AdminManagementPages').then((module) => ({
    default: module.AdminCustomersPage,
  })),
);
const AdminArtistsPage = React.lazy(() =>
  import('./pages/admin/AdminManagementPages').then((module) => ({
    default: module.AdminArtistsPage,
  })),
);
const AdminProductApprovalPage = React.lazy(() =>
  import('./pages/admin/AdminManagementPages').then((module) => ({
    default: module.AdminProductApprovalPage,
  })),
);
const AdminOrdersPage = React.lazy(() =>
  import('./pages/admin/AdminManagementPages').then((module) => ({
    default: module.AdminOrdersPage,
  })),
);
const AdminCommissionsPage = React.lazy(() =>
  import('./pages/admin/AdminManagementPages').then((module) => ({
    default: module.AdminCommissionsPage,
  })),
);
const AdminComplaintsPage = React.lazy(() =>
  import('./pages/admin/AdminManagementPages').then((module) => ({
    default: module.AdminComplaintsPage,
  })),
);
const AdminCouponsPage = React.lazy(() =>
  import('./pages/admin/AdminManagementPages').then((module) => ({
    default: module.AdminCouponsPage,
  })),
);
const AdminMiscPage = React.lazy(() =>
  import('./pages/admin/AdminManagementPages').then((module) => ({
    default: module.AdminMiscPage,
  })),
);

// Legal Pages
const LegalPolicyPage = React.lazy(
  () => import('./pages/legal/LegalPolicyPage'),
);

function getPortalFromPath(pathname) {
  if (pathname.startsWith('/admin')) return 'admin';
  if (pathname.startsWith('/artist')) return 'artist';
  if (pathname.startsWith('/login') || pathname.startsWith('/signup'))
    return 'auth';
  return 'customer';
}

function PortalLoader() {
  const { pathname } = useLocation();
  const portal = getPortalFromPath(pathname);
  const lastPortalRef = useRef(portal);
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);
  const [durationMs, setDurationMs] = useState(1100);
  const [loaderKey, setLoaderKey] = useState(0);

  // Trigger a fresh loader whenever user switches portals (customer/auth/artist/admin)
  useEffect(() => {
    if (lastPortalRef.current === portal) return;
    lastPortalRef.current = portal;
    setDurationMs(680);
    setExiting(false);
    setVisible(true);
    setLoaderKey((k) => k + 1);
  }, [portal]);

  // StrictMode-safe timer effect: whenever visible is true, always schedule exit & hide
  useEffect(() => {
    if (!visible) return;
    const exitTimer = setTimeout(() => setExiting(true), durationMs);
    const hideTimer = setTimeout(() => setVisible(false), durationMs + 460);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(hideTimer);
    };
  }, [visible, loaderKey, durationMs]);

  if (!visible) return null;
  return (
    <BrandLoader
      key={loaderKey}
      portal={portal}
      exiting={exiting}
      durationMs={durationMs}
    />
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <CookieProvider>
        <AuthProvider>
          <StoreProvider>
            <RouteMetadata />
            <PortalLoader />
            <React.Suspense
              fallback={
                <div role="status" className="p-8 text-center">
                  Loading…
                </div>
              }
            >
              <Routes>
                {/* Auth */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />

                {/* Customer Website & Legal Policies */}
                <Route element={<CustomerLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/explore" element={<ExplorePage />} />
                  <Route path="/product/:id/:slug?" element={<ProductDetailsPage />} />
                  <Route path="/artists" element={<ArtistsPage />} />
                  <Route path="/artists/:id" element={<ArtistProfilePage />} />
                  <Route path="/wishlist" element={<WishlistPage />} />
                  <Route
                    path="/moodboard"
                    element={
                      <ProtectedRoute allowedRoles={['customer']}>
                        <MoodboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/gift-box"
                    element={
                      <ProtectedRoute allowedRoles={['customer']}>
                        <GiftBoxBuilderPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/cart" element={<CartPage />} />
                  <Route
                    path="/checkout"
                    element={
                      <ProtectedRoute allowedRoles={['customer']}>
                        <CheckoutPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/notifications"
                    element={
                      <ProtectedRoute>
                        <Notifications />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/messages"
                    element={
                      <ProtectedRoute allowedRoles={['customer']}>
                        <div className="max-w-7xl mx-auto p-5">
                          <AdminChatPage perspective="customer" />
                        </div>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/orders"
                    element={
                      <ProtectedRoute allowedRoles={['customer']}>
                        <OrdersPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/account"
                    element={
                      <ProtectedRoute allowedRoles={['customer']}>
                        <AccountPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/about" element={<AboutPage />} />
                  <Route
                    path="/policies"
                    element={
                      <Navigate to="/policies/terms-and-conditions" replace />
                    }
                  />
                  <Route path="/policies/:slug" element={<LegalPolicyPage />} />
                </Route>

                {/* Artist / Seller Dashboard (Protected for Artist or Admin) */}
                <Route
                  path="/artist"
                  element={
                    <ProtectedRoute allowedRoles={['artist', 'admin']}>
                      <ArtistLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<ArtistDashboardPage />} />
                  <Route path="products" element={<ArtistProductsPage />} />
                  <Route
                    path="products/new"
                    element={<ArtistProductFormPage />}
                  />
                  <Route path="orders" element={<ArtistOrdersPage />} />
                  <Route
                    path="custom-requests"
                    element={<ArtistCustomRequestsPage />}
                  />
                  <Route path="earnings" element={<ArtistEarningsPage />} />
                  <Route path="profile" element={<ArtistProfileEditPage />} />
                  <Route
                    path="verification"
                    element={<ArtistVerificationPage />}
                  />
                  <Route
                    path="messages"
                    element={<AdminChatPage perspective="artist" />}
                  />
                  <Route path="notifications" element={<Notifications />} />
                  <Route
                    path="settings"
                    element={
                      <ArtistSimplePage
                        title="Studio Settings"
                        subtitle="Manage your account and notifications."
                      >
                        <p className="text-sm text-ink-muted">
                          <Link to="/artist/profile" className="underline">
                            Edit studio details
                          </Link>{' '}
                          ·{' '}
                          <Link
                            to="/artist/notifications"
                            className="underline"
                          >
                            Notification settings
                          </Link>
                        </p>
                      </ArtistSimplePage>
                    }
                  />
                  <Route
                    path="support"
                    element={
                      <ArtistSimplePage
                        title="Help & Support"
                        subtitle="Artist onboarding assistance and seller guidelines."
                      >
                        <p className="text-sm text-ink-muted">
                          <Link to="/artist/messages" className="underline">
                            Contact support
                          </Link>{' '}
                          for help with listing approvals, commission or damaged
                          shipments.
                        </p>
                      </ArtistSimplePage>
                    }
                  />
                </Route>

                {/* Admin Dashboard (Protected for Admin) */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<AdminDashboardPage />} />
                  <Route path="customers" element={<AdminCustomersPage />} />
                  <Route path="artists" element={<AdminArtistsPage />} />
                  <Route
                    path="product-approval"
                    element={<AdminProductApprovalPage />}
                  />
                  <Route path="finance" element={<FinancePage />} />
                  <Route path="payments" element={<PaymentsPage />} />
                  <Route path="orders" element={<AdminOrdersPage />} />
                  <Route
                    path="commissions"
                    element={<AdminCommissionsPage />}
                  />
                  <Route path="complaints" element={<AdminComplaintsPage />} />
                  <Route path="coupons" element={<AdminCouponsPage />} />
                  <Route
                    path="chat"
                    element={<AdminChatPage perspective="admin" />}
                  />
                  <Route
                    path="reviews"
                    element={<AdminMiscPage section="reviews" />}
                  />
                  <Route
                    path="reports"
                    element={<AdminMiscPage section="reports" />}
                  />
                  <Route
                    path="categories"
                    element={<AdminMiscPage section="categories" />}
                  />
                  <Route
                    path="settings"
                    element={<AdminMiscPage section="settings" />}
                  />
                  <Route
                    path="support"
                    element={<AdminMiscPage section="support" />}
                  />
                </Route>

                {/* Catch-all */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </React.Suspense>

            <CookieConsent />
            <Toast />
          </StoreProvider>
        </AuthProvider>
      </CookieProvider>
    </BrowserRouter>
  );
}
