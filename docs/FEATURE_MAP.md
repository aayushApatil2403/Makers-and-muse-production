# Historical frontend inventory

This records the original frontend. See [current control scan](CONTROL_AUDIT.md) for the integration build.

Static scan of JSX controls. Handler references include local UI actions. Presence here does not imply API integration or browser coverage.

## src/components/common/CookieConsent.jsx

Controls and handler entry points

- 35 `<Link to="/policies/cookie-policy" className="underline text-brown-warm hover:text-brown-dark">`
- 43 `<button onClick={() => setIsManageOpen(true)} className="mm-btn-ghost text-xs px-3.5 py-2 border bor`
- 46 `<button onClick={rejectOptional} className="mm-btn-secondary text-xs px-4 py-2">`
- 49 `<button onClick={acceptAll} className="mm-btn-primary text-xs px-4 py-2">`
- 67 `<button`
- 68 `onClick={() => setIsManageOpen(false)}`
- 96 `onChange={(e) => setFunctional(e.target.checked)}`
- 109 `onChange={(e) => setAnalytics(e.target.checked)}`
- 116 `<button onClick={rejectOptional} className="mm-btn-secondary text-xs px-4 py-2">`
- 119 `<button onClick={() => savePreferences({ functional, analytics })} className="mm-btn-primary text-xs`

## src/components/common/Footer.jsx

Controls and handler entry points

- 36 `onClick={(e) => { e.preventDefault(); showToast('Social links are editable placeholders.'); }}`
- 44 `onClick={(e) => { e.preventDefault(); showToast('Social links are editable placeholders.'); }}`
- 64 `<li><Link to="/" className="hover:text-brown-dark transition-colors">Home</Link></li>`
- 65 `<li><Link to="/explore" className="hover:text-brown-dark transition-colors">Explore Artworks</Link><`
- 66 `<li><Link to="/artists" className="hover:text-brown-dark transition-colors">Discover Artists</Link><`
- 67 `<li><Link to="/wishlist" className="hover:text-brown-dark transition-colors">Wishlist</Link></li>`
- 68 `<li><Link to="/moodboard" className="hover:text-brown-dark transition-colors">Moodboards</Link></li>`
- 69 `<li><Link to="/gift-box" className="hover:text-brown-dark transition-colors">Gift Box Builder</Link>`
- 70 `<li><Link to="/orders" className="hover:text-brown-dark transition-colors">My Orders</Link></li>`
- 77 `<li><Link to="/signup" className="hover:text-brown-dark transition-colors">Become an Artist</Link></`
- 78 `<li><Link to="/artist" className="hover:text-brown-dark transition-colors">Artist Dashboard</Link></`
- 79 `<li><Link to="/policies/artist-and-seller-policy" className="hover:text-brown-dark transition-colors`
- 80 `<li><Link to="/admin" className="hover:text-brown-dark transition-colors">Admin Portal</Link></li>`
- 81 `<li><Link to="/about" className="hover:text-brown-dark transition-colors">About Makers &amp; Muse</L`
- 82 `<li><Link to="/policies/grievance-and-customer-support" className="hover:text-brown-dark transition-`
- 95 `<form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 pt-1">`
- 99 `onChange={(e) => setEmail(e.target.value)}`
- 103 `<button type="submit" className="mm-btn-primary px-5 shrink-0">`
- 120 `<Link key={p.slug} to={/policies/${p.slug}} className="hover:text-brown-dark underline-offset-4 hove`

## src/components/common/ProductCard.jsx

Controls and handler entry points

- 15 `<Link to={/product/${product.id}} className="block w-full h-full">`
- 25 `<button`
- 26 `onClick={() => toggleWishlist(product.id)}`
- 44 `<Link to={/product/${product.id}} className="min-w-0">`
- 55 `<Link to={/artists/${product.artistId}} className="text-xs text-ink-muted hover:text-brown-warm mt-0`
- 66 `<button`
- 67 `onClick={() => addToCart(product, 1)}`

## src/context/ServerAuth.jsx

Controls and handler entry points

- 33 `if (error) return <main className="p-8">{error} <button onClick={() => location.reload()}>Retry</but`

## src/layouts/AdminLayout.jsx

Controls and handler entry points

- 68 `<button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1 text-brown-dark">`
- 88 `onClick={() => setSidebarOpen(false)}`
- 110 `<button`
- 111 `onClick={async () => {`
- 144 `<div className="fixed inset-0 bg-brown-dark/40" onClick={() => setSidebarOpen(false)} />`
- 155 `<button`
- 156 `onClick={() => setSidebarOpen(true)}`
- 161 `<form onSubmit={handleGlobalSearch} className="relative flex-1 max-w-md hidden sm:block">`
- 166 `onChange={(e) => setGlobalSearch(e.target.value)}`
- 174 `<Link to="/" className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-brown-wa`
- 177 `<Link to="/admin/complaints" className="relative w-9 h-9 rounded-full bg-[#FFFDF9] border border-san`

## src/layouts/ArtistLayout.jsx

Controls and handler entry points

- 51 `<button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1 text-brown-dark">`
- 64 `onClick={() => setSidebarOpen(false)}`
- 91 `<button`
- 92 `onClick={async () => {`
- 114 `<div className="fixed inset-0 bg-brown-dark/40" onClick={() => setSidebarOpen(false)} />`
- 124 `<button`
- 125 `onClick={() => setSidebarOpen(true)}`
- 130 `<Link to="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-brown-warm hover:t`
- 135 `<Link to="/artist/notifications" className="relative w-9 h-9 rounded-full bg-cream flex items-center`

## src/layouts/CustomerLayout.jsx

Controls and handler entry points

- 80 `<form onSubmit={handleSearch} className="hidden md:flex items-center relative">`
- 85 `onChange={(e) => setSearchText(e.target.value)}`
- 119 `<button`
- 120 `onClick={() => setProfileOpen((v) => !v)}`
- 129 `<div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />`
- 139 `onClick={() => setProfileOpen(false)}`
- 146 `onClick={() => setProfileOpen(false)}`
- 153 `onClick={() => setProfileOpen(false)}`
- 160 `onClick={() => setProfileOpen(false)}`
- 167 `onClick={() => setProfileOpen(false)}`
- 174 `onClick={() => setProfileOpen(false)}`
- 179 `<button`
- 180 `onClick={async () => {`
- 194 `onClick={() => setProfileOpen(false)}`
- 201 `onClick={() => setProfileOpen(false)}`
- 209 `onClick={() => setProfileOpen(false)}`
- 216 `onClick={() => setProfileOpen(false)}`
- 223 `onClick={() => setProfileOpen(false)}`
- 236 `<button`
- 237 `onClick={() => setMobileMenuOpen((v) => !v)}`
- 249 `<form onSubmit={handleSearch} className="relative mb-3">`
- 254 `onChange={(e) => setSearchText(e.target.value)}`
- 265 `onClick={() => setMobileMenuOpen(false)}`
- 275 `<Link to="/moodboard" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-xl text-`
- 278 `<Link to="/gift-box" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-xl text-s`
- 281 `<Link to="/orders" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-xl text-sm `
- 284 `<Link to="/login" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-xl text-sm f`

## src/pages/admin/AdminChatPage.jsx

Controls and handler entry points

- 67 `onChange={(e) => setSearch(e.target.value)}`
- 74 `<button`
- 76 `onClick={() => setFilterType(f)}`
- 91 `<button`
- 93 `onClick={() => handleSelect(conv.id)}`
- 134 `<button onClick={() => setMobileShowThread(false)} className="md:hidden p-1 text-brown-dark">`
- 183 `<form onSubmit={handleSend} className="p-3.5 border-t border-sand/60 bg-[#FFFBF5] flex items-center `
- 184 `<button`
- 186 `onClick={() => {}}`
- 194 `onChange={(e) => setDraft(e.target.value)}`
- 198 `<button type="submit" className="mm-btn-primary px-5 py-2.5 shrink-0">`

## src/pages/admin/AdminDashboardPage.jsx

Controls and handler entry points

- 182 `onChange={(e) => {`
- 309 `<Link to="/admin/orders" className="text-xs font-medium text-brown-warm hover:underline">View All →<`
- 360 `<Link to="/admin/artists" className="inline-flex rounded-full bg-brown-dark text-ivory px-3 py-1 tex`
- 377 `<Link to="/admin/artists" className="text-xs font-medium text-brown-warm hover:underline">View All →`
- 381 `<Link key={a.id} to="/admin/artists" className="group flex flex-col items-center gap-1.5">`

## src/pages/admin/AdminManagementPages.jsx

Controls and handler entry points

- 34 `<input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search customers..." cl`
- 52 `<button onClick={() => toggleStatus(c.id)} className="mm-btn-secondary py-1.5 px-3 text-xs">`
- 79 `<input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search artists..." clas`
- 101 `<button onClick={() => setArtistVerification(a.id, 'Approved')} className="mm-btn-primary py-1.5 px-`
- 104 `<button onClick={() => setArtistVerification(a.id, 'Rejected')} className="rounded-full border borde`
- 129 `<button`
- 131 `onClick={() => setFilter(t)}`
- 150 `onChange={(e) => setReasons({ ...reasons, [p.id]: e.target.value })}`
- 155 `<button onClick={() => setProductApproval(p.id, 'Approved')} className="mm-btn-primary py-1.5 px-3.5`
- 156 `<button onClick={() => setProductApproval(p.id, 'Rejected', reasons[p.id] || 'Needs clearer studio p`
- 189 `<select value={o.status} onChange={(e) => updateOrderStatus(o.id, e.target.value)} className="rounde`
- 228 `onChange={(e) => setCommissionRate(Math.max(0, Math.min(30, Number(e.target.value))) / 100)}`
- 232 `<button onClick={() => showToast(Commission updated to ${Math.round(commissionRate * 100)}% (demo).)`
- 267 `<button onClick={() => updateComplaint(c.id, 'Resolved', 'Approved refund/remake per Return Policy.'`
- 268 `<button onClick={() => updateComplaint(c.id, 'In Review', 'Escalated to Artist packaging check.')} c`
- 269 `<button onClick={() => updateComplaint(c.id, 'Rejected', 'Review closed with explanation sent.')} cl`
- 310 `<form onSubmit={handleCreate} className="mm-card-cream p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-c`
- 311 `<div><label className="mm-label">Code</label><input required value={form.code} onChange={(e) => setF`
- 312 `<div><label className="mm-label">Type</label><select value={form.type} onChange={(e) => setForm({ ..`
- 313 `<div><label className="mm-label">Value</label><input type="number" min={1} value={form.value} onChan`
- 314 `<div><label className="mm-label">Expiry</label><input type="date" value={form.validity} onChange={(e`
- 315 `<button type="submit" className="mm-btn-primary py-2.5"><Plus className="w-4 h-4" /> Create</button>`
- 352 `<button`
- 354 `onClick={() => handleToggle(cp)}`
- 367 `<button`
- 369 `onClick={() => handleToggle(cp)}`
- 395 `<form`
- 396 `onSubmit={(e) => {`
- 405 `<input value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="New category name..."`
- 406 `<button type="submit" className="mm-btn-primary px-5 shrink-0">Add</button>`
- 412 `<button onClick={() => setCategories((p) => p.filter((c) => c !== cat))} className="text-[#8B4429] p`
- 477 `<button onClick={() => showToast('Settings saved locally (demo).')} className="mm-btn-primary">Ackno`

## src/pages/artist/ArtistCustomRequestsPage.jsx

Controls and handler entry points

- 29 `<button onClick={() => updateCustomRequestStatus(req.id, 'Accepted')} className="mm-btn-primary py-2`
- 32 `<button`
- 33 `onClick={() => updateCustomRequestStatus(req.id, 'Rejected')}`

## src/pages/artist/ArtistDashboardPage.jsx

Controls and handler entry points

- 28 `<Link to="/artist/products/new" className="mm-btn-primary shrink-0">`
- 56 `<Link to="/artist/orders" className="text-xs font-medium text-brown-warm hover:underline inline-flex`
- 86 `<Link to="/artist/custom-requests" className="text-xs text-brown-warm hover:underline">Manage</Link>`
- 102 `<Link to="/artist/products/new" className="mm-btn-secondary py-2 text-xs">Add Product</Link>`
- 103 `<Link to="/artist/earnings" className="mm-btn-secondary py-2 text-xs">View Earnings</Link>`
- 104 `<Link to="/artist/verification" className="mm-btn-secondary py-2 text-xs">Verification</Link>`
- 105 `<Link to="/artist/messages" className="mm-btn-secondary py-2 text-xs">Customer Chat</Link>`

## src/pages/artist/ArtistEarningsPage.jsx

Controls and handler entry points


## src/pages/artist/ArtistOrdersPage.jsx

Controls and handler entry points

- 20 `<button`
- 22 `onClick={() => setFilter(t)}`
- 55 `onChange={(e) => updateOrderStatus(o.id, e.target.value)}`

## src/pages/artist/ArtistProductFormPage.jsx

Controls and handler entry points

- 69 `<form onSubmit={handleSubmit} className="mm-card p-6 sm:p-8 space-y-5">`
- 73 `<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} pla`
- 78 `<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} class`
- 84 `<select value={form.style} onChange={(e) => setForm({ ...form, style: e.target.value })} className="`
- 91 `<textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description`
- 96 `<input required type="number" min={1} value={form.price} onChange={(e) => setForm({ ...form, price: `
- 100 `<input type="number" min={1} value={form.originalPrice} onChange={(e) => setForm({ ...form, original`
- 105 `<input required value={form.materials} onChange={(e) => setForm({ ...form, materials: e.target.value`
- 109 `<input required value={form.dimensions} onChange={(e) => setForm({ ...form, dimensions: e.target.val`
- 114 `<input required type="number" min={1} value={form.stock} onChange={(e) => setForm({ ...form, stock: `
- 118 `<input value={form.preparationTime} onChange={(e) => setForm({ ...form, preparationTime: e.target.va`
- 123 `<input type="number" min={0} value={form.shippingCharges} onChange={(e) => setForm({ ...form, shippi`
- 127 `<input value={form.returnEligibility} onChange={(e) => setForm({ ...form, returnEligibility: e.targe`
- 138 `<button`
- 141 `onClick={() => setForm({ ...form, image: img })}`
- 154 `onChange={(e) => setForm({ ...form, customisationAvailable: e.target.checked })}`
- 161 `<button type="button" onClick={() => navigate('/artist/products')} className="mm-btn-secondary">Canc`
- 162 `<button type="submit" className="mm-btn-primary">`

## src/pages/artist/ArtistProductsPage.jsx

Controls and handler entry points

- 21 `<Link to="/artist/products/new" className="mm-btn-primary">`
- 28 `<button`
- 30 `onClick={() => setFilter(tab)}`
- 65 `<button`
- 66 `onClick={() => updateProduct(p.id, { price: p.price + 100 })}`
- 72 `<button`
- 73 `onClick={() => deleteProduct(p.id)}`

## src/pages/artist/ArtistProfilePages.jsx

Controls and handler entry points

- 22 `<div><label className="mm-label">Artist Name</label><input value={form.artistName} onChange={(e) => `
- 23 `<div><label className="mm-label">Studio Name</label><input value={form.studioName} onChange={(e) => `
- 25 `<div><label className="mm-label">Short Biography</label><textarea rows={2} value={form.bio} onChange`
- 26 `<div><label className="mm-label">Creative Journey</label><textarea rows={3} value={form.journey} onC`
- 28 `<div><label className="mm-label">Instagram</label><input value={form.instagram} onChange={(e) => set`
- 29 `<div><label className="mm-label">Contact Email</label><input value={form.email} onChange={(e) => set`
- 31 `<button onClick={() => showToast('Studio profile saved (demo).')} className="mm-btn-primary">Save St`
- 55 `<button type="button" onClick={() => showToast('Document slot selected (demo UI only).', 'neutral')}`
- 67 `<button`
- 68 `onClick={() => {`

## src/pages/auth/LoginPage.jsx

Controls and handler entry points

- 68 `<button`
- 71 `onClick={() => setRole(r)}`
- 84 `<button`
- 86 `onClick={() => { setMode('otp'); setError(''); }}`
- 93 `<button`
- 95 `onClick={() => { setMode('password'); setError(''); }}`
- 112 `<form onSubmit={handleOtpSubmit} className="space-y-4">`
- 118 `onChange={(e) => setPhone(e.target.value)}`
- 129 `onChange={(e) => setOtp(e.target.value)}`
- 135 `<button type="submit" className="mm-btn-primary w-full py-3">`
- 140 `<form onSubmit={handlePasswordSubmit} className="space-y-4">`
- 146 `onChange={(e) => setIdentifier(e.target.value)}`
- 158 `onChange={(e) => setPassword(e.target.value)}`
- 163 `<button`
- 165 `onClick={() => setShowPass((v) => !v)}`
- 175 `<input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className=`
- 178 `{demoMode && <> <button`
- 180 `onClick={() => showToast('Password reset link simulated (demo mode).', 'neutral')}`
- 187 `<button type="submit" className="mm-btn-primary w-full py-3">`
- 195 `<Link to="/signup" className="font-semibold text-brown-dark hover:underline">Sign Up</Link>`

## src/pages/auth/SignupPage.jsx

Controls and handler entry points

- 60 `<button`
- 63 `onClick={() => setForm({ ...form, role: opt.value })}`
- 80 `<form onSubmit={handleSubmit} className="space-y-3.5">`
- 87 `onChange={(e) => setForm({ ...form, fullName: e.target.value })}`
- 98 `onChange={(e) => setForm({ ...form, phone: e.target.value })}`
- 111 `onChange={(e) => setForm({ ...form, email: e.target.value })}`
- 125 `onChange={(e) => setForm({ ...form, password: e.target.value })}`
- 129 `<button`
- 131 `onClick={() => setShowPass((v) => !v)}`
- 144 `onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}`
- 157 `onChange={(e) => setForm({ ...form, acceptedTerms: e.target.checked })}`
- 162 `<Link to="/policies/terms-and-conditions" className="underline text-brown-warm">Terms &amp; Conditio`
- 163 `<Link to="/policies/privacy-policy" className="underline text-brown-warm">Privacy Policy</Link>.`
- 171 `onChange={(e) => setForm({ ...form, marketingConsent: e.target.checked })}`
- 180 `<button type="submit" className="mm-btn-primary w-full py-3 mt-1">`
- 186 `Already have an account? <Link to="/login" className="font-semibold text-brown-dark hover:underline"`

## src/pages/customer/AboutPage.jsx

Controls and handler entry points

- 19 `<Link to="/explore" className="mm-btn-primary">Explore Artworks <ArrowRight className="w-4 h-4" /></`
- 20 `<Link to="/signup" className="mm-btn-secondary">Join as an Artist</Link>`

## src/pages/customer/AccountPage.jsx

Controls and handler entry points

- 68 `<button`
- 70 `onClick={() => setActive(item.id)}`
- 79 `<button`
- 80 `onClick={async () => { if (!await logout()) return; navigate('/'); }}`
- 110 `<input value={name} onChange={(e) => setName(e.target.value)} className="mm-input" />`
- 114 `<input value={city} onChange={(e) => setCity(e.target.value)} className="mm-input" />`
- 117 `<button`
- 118 `onClick={async () => {`
- 145 `<Link to="/gift-box" className="mm-btn-secondary py-1.5 px-4 text-xs">Build New Box</Link>`
- 188 `<button onClick={() => setIsManageOpen(true)} className="mm-btn-secondary py-2 px-4 text-xs shrink-0`
- 198 `<button`
- 199 `onClick={() => showToast('Delete account request submitted (demo only).', 'neutral')}`

## src/pages/customer/ArtistProfilePage.jsx

Controls and handler entry points

- 54 `<button`
- 55 `onClick={() => toggleFollowArtist(artist.id)}`
- 61 `<button onClick={() => setContactOpen(true)} className="mm-btn-secondary">`
- 98 `<Link to="/explore" className="text-xs font-medium text-brown-warm hover:underline">Explore Marketpl`
- 140 `<button onClick={() => setContactOpen(false)} className="p-1 text-ink-muted hover:text-brown-dark">`
- 147 `<form onSubmit={handleSendInquiry} className="space-y-3">`
- 151 `onChange={(e) => setMessage(e.target.value)}`
- 156 `<button type="submit" className="mm-btn-primary w-full">`

## src/pages/customer/ArtistsPage.jsx

Controls and handler entry points

- 43 `onChange={(e) => setQuery(e.target.value)}`
- 50 `<button`
- 52 `onClick={() => setSpecialty(cat)}`
- 91 `<Link to={/artists/${artist.id}} className="mm-btn-primary w-full mt-4 py-2.5 text-xs">`

## src/pages/customer/CartPage.jsx

Controls and handler entry points

- 50 `<Link to="/explore" className="mm-btn-primary">Explore Artworks</Link>`
- 51 `<Link to="/gift-box" className="mm-btn-secondary">Build Gift Box</Link>`
- 66 `<Link to={item.isGiftBox ? '/gift-box' : /product/${item.id}}>`
- 82 `<button`
- 83 `onClick={() => updateCartQty(item.id, -1)}`
- 90 `<button`
- 91 `onClick={() => updateCartQty(item.id, 1)}`
- 98 `<button`
- 99 `onClick={() => removeFromCart(item.id)}`
- 115 `<form onSubmit={handleApplyCoupon} className="flex gap-2">`
- 120 `onChange={(e) => setCouponInput(e.target.value)}`
- 125 `<button type="submit" className="mm-btn-secondary py-2 px-4 text-xs">Apply</button>`
- 130 `<button onClick={() => setAppliedCoupon(null)} className="underline">Remove</button>`
- 164 `<button onClick={() => navigate('/checkout')} className="mm-btn-primary w-full py-3">`
- 169 `Protected by our <Link to="/policies/return-and-refund-policy" className="underline">Return &amp; Re`

## src/pages/customer/CheckoutPage.jsx

Controls and handler entry points

- 66 `<Link to="/orders" className="mm-btn-primary">Track in My Orders</Link>`
- 67 `<Link to="/explore" className="mm-btn-secondary">Continue Exploring</Link>`
- 114 `<button`
- 115 `onClick={() => setAddingAddress((v) => !v)}`
- 123 `<form onSubmit={handleSaveAddress} className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl `
- 124 `<input required placeholder="Full Name" value={addrForm.name} onChange={(e) => setAddrForm({ ...addr`
- 125 `<input required placeholder="Mobile Number" value={addrForm.phone} onChange={(e) => setAddrForm({ ..`
- 126 `<input required placeholder="Street Address / Landmark" value={addrForm.line1} onChange={(e) => setA`
- 127 `<input required placeholder="City" value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm,`
- 128 `<input required placeholder="State" value={addrForm.state} onChange={(e) => setAddrForm({ ...addrFor`
- 129 `<input required placeholder="Pincode" value={addrForm.pincode} onChange={(e) => setAddrForm({ ...add`
- 130 `<button type="submit" className="mm-btn-primary py-2 text-xs">Save Address</button>`
- 146 `onChange={() => setSelectedAddressId(addr.id)}`
- 179 `onChange={() => setDeliveryMethod(m.id)}`
- 195 `<button`
- 198 `onClick={() => setPaymentMethod(pm)}`
- 247 `onChange={(e) => setAgreedTerms(e.target.checked)}`
- 252 `<Link to="/policies/terms-and-conditions" className="underline text-brown-warm">Terms &amp; Conditio`
- 253 `<Link to="/policies/return-and-refund-policy" className="underline text-brown-warm">Return &amp; Ref`
- 254 `<Link to="/policies/privacy-policy" className="underline text-brown-warm">Privacy Policy</Link>.`
- 258 `<button`
- 259 `onClick={handlePlaceOrder}`

## src/pages/customer/ExplorePage.jsx

Controls and handler entry points

- 83 `<button onClick={clearFilters} className="text-xs font-medium text-brown-warm hover:underline">`
- 97 `onChange={() => toggleDraft(draftCategories, setDraftCategories, cat)}`
- 115 `onChange={(e) => setDraftMaxPrice(Number(e.target.value))}`
- 124 `<button onClick={applyFilters} className="mm-btn-primary w-full">`
- 141 `<div className="fixed inset-0 bg-brown-dark/40" onClick={() => setMobileFilterOpen(false)} />`
- 144 `<button onClick={() => setMobileFilterOpen(false)} className="p-1 text-brown-dark">`
- 163 `<button`
- 164 `onClick={() => setMobileFilterOpen(true)}`
- 171 `onChange={(e) => setSortBy(e.target.value)}`
- 188 `onChange={(e) => setQuery(e.target.value)}`
- 203 `<button onClick={clearFilters} className="text-brown-warm underline ml-1">Reset</button>`
- 211 `<button onClick={clearFilters} className="mm-btn-primary mt-5">Clear Filters</button>`

## src/pages/customer/GiftBoxBuilderPage.jsx

Controls and handler entry points

- 90 `<button`
- 92 `onClick={() => setStep(s.num)}`
- 113 `<button`
- 115 `onClick={() => {`
- 144 `<button`
- 146 `onClick={() => toggleItem(prod)}`
- 171 `<button`
- 173 `onClick={() => setSelectedPack(pack)}`
- 195 `onChange={(e) => setRecipient(e.target.value)}`
- 205 `onChange={(e) => setMessage(e.target.value)}`
- 221 `<button`
- 223 `onClick={() => setStep((s) => Math.max(1, s - 1))}`
- 229 `<button onClick={() => setStep((s) => Math.min(4, s + 1))} className="mm-btn-primary">`
- 233 `<button onClick={handleAddGiftBox} disabled={selectedItems.length === 0} className="mm-btn-primary">`
- 275 `<button`
- 276 `onClick={handleAddGiftBox}`

## src/pages/customer/HomePage.jsx

Controls and handler entry points

- 77 `<Link to="/explore" className="mm-btn-primary px-7 py-3 text-sm">`
- 80 `<Link to="/gift-box" className="mm-btn-secondary px-6 py-3 text-sm">`
- 126 `<Link to="/explore" className="text-sm font-medium text-brown-warm hover:text-brown-dark inline-flex`
- 160 `<Link to="/explore" className="text-sm font-medium text-brown-warm hover:text-brown-dark inline-flex`
- 184 `<Link to="/gift-box" className="mm-btn-primary">`
- 187 `<Link to="/moodboard" className="mm-btn-secondary">`
- 216 `<Link to="/explore?sort=popular" className="text-sm font-medium text-brown-warm hover:text-brown-dar`
- 234 `<Link to="/artists" className="text-sm font-medium text-brown-warm hover:text-brown-dark inline-flex`
- 268 `<Link to="/explore?sort=newest" className="text-sm font-medium text-brown-warm hover:text-brown-dark`

## src/pages/customer/MoodboardPage.jsx

Controls and handler entry points

- 86 `<form onSubmit={createBoard} className="flex gap-2 w-full md:w-auto">`
- 90 `onChange={(e) => setNewBoardName(e.target.value)}`
- 94 `<button type="submit" className="mm-btn-primary px-5 shrink-0">`
- 103 `<button`
- 105 `onClick={() => {`
- 129 `onChange={(e) => setTitleDraft(e.target.value)}`
- 133 `<button onClick={renameBoard} className="mm-btn-primary py-1.5 px-3 text-xs">`
- 140 `<button`
- 141 `onClick={() => {`
- 152 `<button onClick={() => showToast('Moodboard saved to browser storage!')} className="mm-btn-secondary`
- 170 `<button`
- 171 `onClick={() => removeItem(item.id)}`
- 196 `<button onClick={() => addProductToBoard(p)} className="mm-btn-secondary py-1 px-2.5 text-[11px]">`
- 204 `<form onSubmit={addInspirationImage} className="mm-card p-5 space-y-3">`
- 211 `onChange={(e) => setCustomImgUrl(e.target.value)}`
- 218 `onChange={(e) => setCustomCaption(e.target.value)}`
- 222 `<button type="submit" className="mm-btn-primary w-full py-2 text-xs">Add to Board</button>`

## src/pages/customer/OrdersPage.jsx

Controls and handler entry points

- 36 `<button`
- 38 `onClick={() => setTab(t)}`
- 76 `<button onClick={() => setSelectedOrder(order)} className="mm-btn-secondary py-1.5 px-3.5 text-xs">`
- 80 `<button`
- 81 `onClick={() => updateOrderStatus(order.id, 'Cancelled')}`
- 89 `<button`
- 90 `onClick={() => setActionModal({ orderId: order.id, type: 'Return Request' })}`
- 95 `<button`
- 96 `onClick={() => setActionModal({ orderId: order.id, type: 'Damaged Product' })}`
- 120 `<button onClick={() => setSelectedOrder(null)} className="p-1 text-ink-muted"><X className="w-5 h-5"`
- 150 `<button onClick={() => setActionModal(null)} className="p-1 text-ink-muted"><X className="w-5 h-5" /`
- 155 `<form onSubmit={handleSubmitComplaint} className="space-y-3">`
- 160 `onChange={(e) => setReason(e.target.value)}`
- 164 `<button type="submit" className="mm-btn-primary w-full">Submit Request (Demo)</button>`

## src/pages/customer/ProductDetailsPage.jsx

Controls and handler entry points

- 49 `<Link to="/" className="hover:text-brown-dark">Home</Link>`
- 51 `<Link to="/explore" className="hover:text-brown-dark">Explore</Link>`
- 62 `<button`
- 64 `onClick={() => setActiveImage(img)}`
- 88 `<Link to={/artists/${product.artistId}} className="text-sm text-ink-muted hover:text-brown-warm mt-1`
- 123 `onChange={(e) => setCustomNote(e.target.value)}`
- 133 `<button`
- 134 `onClick={() => setQty((q) => Math.max(1, q - 1))}`
- 141 `<button`
- 142 `onClick={() => setQty((q) => Math.min(product.stock || 10, q + 1))}`
- 150 `<button`
- 151 `onClick={() => addToCart({ ...product, meta: customNote ? { customNote } : null }, qty)}`
- 157 `<button`
- 158 `onClick={() => toggleWishlist(product.id)}`
- 192 `<button`
- 194 `onClick={() => setActiveTab(t.id)}`
- 214 `<button`
- 215 `onClick={() => setOpenAccordion(openAccordion === row.key ? null : row.key)}`
- 258 `<Link to={/artists/${artist.id}} className="mm-btn-secondary py-2 px-4 text-xs mt-2">`

## src/pages/customer/WishlistPage.jsx

Controls and handler entry points

- 18 `<Link to="/moodboard" className="mm-btn-secondary text-xs">`
- 32 `<Link to="/explore" className="mm-btn-primary mt-2">Explore Artworks</Link>`
- 38 `<Link to={/product/${product.id}} className="aspect-square overflow-hidden bg-cream">`
- 42 `<Link to={/product/${product.id}}>`
- 48 `<button`
- 49 `onClick={() => addToCart(product, 1)}`
- 54 `<button`
- 55 `onClick={() => toggleWishlist(product.id)}`

## src/pages/legal/LegalPolicyPage.jsx

Controls and handler entry points

- 128 `<Link to="/policies/grievance-and-customer-support" className="mm-btn-primary py-2.5 px-5 text-xs sh`
