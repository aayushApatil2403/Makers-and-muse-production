# JSX control inventory

Static scan of source JSX elements with the Babel parser. All 86 literal internal navigation targets matched router paths. The scan checked buttons for click handlers or form submission context, forms for submission handlers and links for destinations. Counts include repeated components once per source occurrence. Dynamic destinations, conditional role visibility, handler correctness and successful submission require browser checks.

| Source under src | Buttons | Forms | Inputs, selects and textareas | Links and redirects |
|---|---:|---:|---:|---:|
| App.jsx | 0 | 0 | 0 | 5 |
| components/common/AccountSecurity.jsx | 4 | 1 | 1 | 0 |
| components/common/Agreement.jsx | 0 | 0 | 1 | 0 |
| components/common/BrandLogo.jsx | 0 | 0 | 0 | 1 |
| components/common/CookieConsent.jsx | 6 | 0 | 2 | 1 |
| components/common/Footer.jsx | 0 | 0 | 0 | 15 |
| components/common/Notifications.jsx | 2 | 0 | 0 | 1 |
| components/common/PrivateImage.jsx | 1 | 0 | 0 | 0 |
| components/common/ProductCard.jsx | 2 | 0 | 0 | 3 |
| context/ServerAuth.jsx | 9 | 1 | 6 | 0 |
| context/StoreContext.jsx | 1 | 0 | 0 | 0 |
| layouts/AdminLayout.jsx | 3 | 1 | 1 | 3 |
| layouts/ArtistLayout.jsx | 3 | 0 | 0 | 3 |
| layouts/CustomerLayout.jsx | 3 | 2 | 2 | 19 |
| pages/admin/AdminChatPage.jsx | 7 | 1 | 2 | 0 |
| pages/admin/AdminDashboardPage.jsx | 0 | 0 | 1 | 5 |
| pages/admin/AdminManagementPages.jsx | 16 | 3 | 11 | 2 |
| pages/admin/FinancePage.jsx | 6 | 3 | 7 | 0 |
| pages/admin/PaymentsPage.jsx | 2 | 1 | 3 | 0 |
| pages/artist/ArtistCustomRequestsPage.jsx | 2 | 0 | 0 | 0 |
| pages/artist/ArtistDashboardPage.jsx | 0 | 0 | 0 | 7 |
| pages/artist/ArtistOrdersPage.jsx | 1 | 0 | 1 | 0 |
| pages/artist/ArtistProductFormPage.jsx | 2 | 1 | 13 | 0 |
| pages/artist/ArtistProductsPage.jsx | 3 | 0 | 0 | 1 |
| pages/artist/ArtistProfilePages.jsx | 2 | 0 | 8 | 0 |
| pages/auth/LoginPage.jsx | 4 | 1 | 3 | 1 |
| pages/auth/SignupPage.jsx | 3 | 1 | 7 | 3 |
| pages/customer/AboutPage.jsx | 0 | 0 | 0 | 2 |
| pages/customer/AccountPage.jsx | 5 | 0 | 2 | 2 |
| pages/customer/ArtistProfilePage.jsx | 4 | 1 | 1 | 2 |
| pages/customer/ArtistsPage.jsx | 1 | 0 | 1 | 1 |
| pages/customer/CartPage.jsx | 6 | 1 | 1 | 4 |
| pages/customer/CheckoutPage.jsx | 4 | 1 | 10 | 3 |
| pages/customer/ExplorePage.jsx | 6 | 0 | 4 | 0 |
| pages/customer/GiftBoxBuilderPage.jsx | 8 | 0 | 2 | 0 |
| pages/customer/HomePage.jsx | 0 | 0 | 0 | 12 |
| pages/customer/MoodboardPage.jsx | 8 | 2 | 4 | 0 |
| pages/customer/OrdersPage.jsx | 10 | 3 | 7 | 1 |
| pages/customer/ProductDetailsPage.jsx | 8 | 0 | 1 | 5 |
| pages/customer/WishlistPage.jsx | 2 | 0 | 0 | 4 |
| pages/legal/LegalPolicyPage.jsx | 0 | 0 | 0 | 4 |
| routes/ProtectedRoute.jsx | 0 | 0 | 0 | 2 |
| Total | 144 | 24 | 102 | 112 |
