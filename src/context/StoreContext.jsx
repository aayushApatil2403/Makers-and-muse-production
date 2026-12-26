import React, { createContext, useContext, useState, useEffect } from 'react';
import { api, auth } from '../config/firebase';
import { useAuth } from './AuthContext';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const { user } = useAuth();
  return (
    <AccountStore key={user?.id || 'guest'} user={user}>
      {children}
    </AccountStore>
  );
}

function AccountStore({ user, children }) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [products, setProducts] = useState([]);
  const [artists, setArtists] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [customRequests, setCustomRequests] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [followedArtists, setFollowedArtists] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [moodboards, setMoodboards] = useState([]);
  const [savedGiftBoxes, setSavedGiftBoxes] = useState([]);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [toast, setToast] = useState(null);
  const [commissionRate, setCommissionRate] = useState(0);
  const [categories, setCategories] = useState([]);
  const queue = React.useRef(Promise.resolve());
  const previous = React.useRef('');
  useEffect(() => {
    let active = true;
    Promise.all([
      api(
        user?.role === 'artist'
          ? '/artist/products'
          : user?.role === 'admin'
            ? '/admin/products'
            : '/products',
      ).catch((e) => {
        if (user?.role === 'admin' && e.status === 403) return [];
        throw e;
      }),
      user ? api('/personal') : null,
      api('/artists'),
      api('/categories'),
    ])
      .then(([rows, data, profiles, names]) => {
        if (!active) return;
        const catalog = rows.map((p) => ({
          ...p,
          price: p.pricePaise / 100,
          originalPrice: (p.originalPricePaise || p.pricePaise) / 100,
          approvalStatus: p.status[0] + p.status.slice(1).toLowerCase(),
          rating: p.rating ?? 0,
          reviewCount: p.reviewCount ?? 0,
          shortDescription: p.description,
          artistName: p.artistName || 'Independent artist',
        }));
        setArtists(profiles);
        setProducts(catalog);
        setCategories(
          names.length ? names : [...new Set(catalog.map((p) => p.category))],
        );
        const guest = JSON.parse(
          sessionStorage.getItem('mam_guest_cart') || '[]',
        );
        if (data) {
          setMoodboards(data.moodboards || []);
          setSavedGiftBoxes(data.savedGiftBoxes || []);
          setWishlist(data.wishlist);
          setFollowedArtists(data.followedArtists);
          setAddresses(data.addresses);
        }
        if (data || guest.length) {
          const merged = new Map((data?.cart || []).map((i) => [i.id, i.qty]));
          for (const i of guest)
            if (
              catalog.some((p) => p.id === i.id) &&
              Number.isInteger(i.qty) &&
              i.qty > 0
            )
              merged.set(i.id, Math.min(50, (merged.get(i.id) || 0) + i.qty));
          if (user && guest.length) previous.current = 'guest';
          setCart(
            [...merged]
              .map(([id, qty]) => ({ id, qty }))
              .flatMap((i) => {
                const item = [...catalog, ...(data?.savedGiftBoxes || [])].find(
                  (p) => p.id === i.id,
                );
                return item ? [{ ...item, qty: i.qty }] : [];
              }),
          );
        }
        setReady(true);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (!ready) return;
    const data = {
      cart: cart.map(({ id, qty }) => ({ id, qty })),
      wishlist,
      followedArtists,
      addresses,
      moodboards,
      savedGiftBoxes,
    };
    if (!user) {
      sessionStorage.setItem('mam_guest_cart', JSON.stringify(data.cart));
      return;
    }
    const serialized = JSON.stringify(data);
    const before = previous.current;
    previous.current = serialized;
    if (!before || before === serialized) return;
    queue.current = queue.current
      .then(
        () =>
          auth.currentUser?.uid === user.id && api('/personal', data, 'PUT'),
      )
      .then((result) => {
        if (result?.ok) sessionStorage.removeItem('mam_guest_cart');
      })
      .catch((e) => setError(e.message));
  }, [
    ready,
    cart,
    wishlist,
    followedArtists,
    addresses,
    moodboards,
    savedGiftBoxes,
  ]);
  const [rates, setRates] = useState(null);
  useEffect(() => {
    if (ready && cart.length && !rates)
      api('/pricing')
        .then(setRates)
        .catch((e) => showToast(e.message, 'neutral'));
  }, [ready, !!cart.length]);
  if (error)
    return (
      <main className="p-8">
        Sync failed. {error}{' '}
        <button onClick={() => location.reload()}>Reload</button>
      </main>
    );
  if (!ready) return <main className="p-8">Loading marketplace…</main>;

  const showToast = (message, tone = 'success') => {
    setToast({ message, tone, id: Date.now() });
    setTimeout(
      () => setToast((curr) => (curr?.message === message ? null : curr)),
      3200,
    );
  };

  // Cart operations
  const addToCart = (item, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) {
        return prev.map((c) =>
          c.id === item.id ? { ...c, qty: c.qty + qty } : c,
        );
      }
      return [
        ...prev,
        {
          id: item.id,
          title: item.title,
          artistName: item.artistName || 'Makers & Muse Curated',
          price: item.price,
          qty,
          image: item.image,
          isGiftBox: Boolean(item.isGiftBox),
          meta: item.meta || null,
        },
      ];
    });
    showToast(`Added "${item.title}" to cart`);
  };

  const updateCartQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.id === id ? { ...c, qty: Math.max(0, c.qty + delta) } : c,
        )
        .filter((c) => c.qty > 0),
    );
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((c) => c.id !== id));
    showToast('Item removed from cart', 'neutral');
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
  };

  const toggleWishlist = (productId) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      showToast(
        exists ? 'Removed from wishlist' : 'Saved to wishlist',
        exists ? 'neutral' : 'success',
      );
      return exists
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
    });
  };

  const toggleFollowArtist = (artistId) => {
    setFollowedArtists((prev) => {
      const exists = prev.includes(artistId);
      showToast(exists ? 'Unfollowed artist' : 'Now following artist');
      return exists
        ? prev.filter((id) => id !== artistId)
        : [...prev, artistId];
    });
  };

  // Cart Totals
  const getCartTotals = (delivery = 'standard') => {
    const subtotal = cart.reduce(
      (sum, item) => sum + Math.round(item.price * 100) * item.qty,
      0,
    );
    const discount = !appliedCoupon?.active
      ? 0
      : appliedCoupon.type === 'Percentage'
        ? Math.round((subtotal * appliedCoupon.value) / 100)
        : Math.min(subtotal, appliedCoupon.value * 100);
    const shipping =
      !rates ||
      !subtotal ||
      (delivery === 'standard' && subtotal >= rates.freeAt)
        ? 0
        : rates[delivery];
    const taxes = Math.round(
      ((subtotal - discount) * (rates?.taxBps || 0)) / 10000,
    );
    const paise = subtotal + shipping + taxes - discount;
    return {
      subtotal: subtotal / 100,
      platformFee: 0,
      shipping: shipping / 100,
      discount: discount / 100,
      taxes: taxes / 100,
      total: paise / 100,
      paise,
      configured: !!rates,
    };
  };

  async function applyCouponCode(code) {
    try {
      setAppliedCoupon(
        await api('/coupons/' + encodeURIComponent(code.trim())),
      );
      return true;
    } catch (e) {
      showToast(e.message, 'neutral');
      return false;
    }
  }

  // Orders
  async function updateOrderStatus(id, status) {
    try {
      await api('/artist/orders/' + id, { status }, 'PATCH');
      setOrders((list) =>
        list.map((o) => (o.id === id ? { ...o, status } : o)),
      );
    } catch (e) {
      showToast(e.message, 'neutral');
    }
  }
  async function reloadOrders() {
    if (!user) return;
    const rows = await api(
      user.role === 'artist'
        ? '/artist/orders'
        : user.role === 'admin'
          ? '/admin/orders'
          : '/orders',
    );
    setOrders(
      rows.map((o) => ({
        ...o,
        artistName: [...new Set(o.items.map((i) => i.artistId))].join(', '),
        paymentStatus: o.payment,
        paymentMethod: 'SBI UPI',
        customerName: o.address.name,
        shippingAddress: [
          o.address.line1,
          o.address.city,
          o.address.state,
          o.address.pincode,
        ].join(', '),
        date: new Date(
          (o.createdAt || o.at)._seconds * 1000,
        ).toLocaleDateString(),
        total: o.total / 100,
        subtotal: o.items.reduce((n, i) => n + i.qty * i.price, 0) / 100,
        items: o.items.map((i) => ({ ...i, price: i.price / 100 })),
        trackingSteps: [o.status, ...Object.values(o.fulfilment || {})],
        currentStep: Object.keys(o.fulfilment || {}).length,
      })),
    );
  }

  async function fileOrderComplaint(
    orderId,
    type,
    notes,
    itemId,
    attachmentId,
  ) {
    return api('/orders/' + orderId + '/complaints', {
      type,
      notes,
      itemId,
      attachmentId,
    });
  }

  // Product CRUD & Approval
  async function addProduct(p) {
    try {
      const result = await api('/products', {
        ...p,
        pricePaise: p.price * 100,
      });
      const image = p.imageId
        ? (await api('/uploads/' + p.imageId)).url
        : p.image;
      setProducts((list) => [
        { ...p, image, id: result.id, approvalStatus: 'Pending', rating: 0 },
        ...list,
      ]);
      showToast('Submitted for review');
      return true;
    } catch (e) {
      showToast(e.message, 'neutral');
      return false;
    }
  }
  async function changeProduct(id, path, data, patch) {
    try {
      await api(path + id, data, 'PATCH');
      setProducts((list) =>
        list.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      );
    } catch (e) {
      showToast(e.message, 'neutral');
    }
  }
  const updateProduct = (id, { price }) =>
    changeProduct(
      id,
      '/artist/products/',
      { pricePaise: Math.round(price * 100) },
      { price, approvalStatus: 'Pending' },
    );
  const deleteProduct = (id) =>
    changeProduct(
      id,
      '/artist/products/',
      { archive: true },
      { approvalStatus: 'Archived' },
    );
  const setProductApproval = (id, approvalStatus, reason = '') =>
    changeProduct(
      id,
      '/admin/products/',
      { status: approvalStatus.toUpperCase(), reason },
      { approvalStatus },
    );

  // Artist verification
  async function setArtistVerification(id, verificationStatus) {
    try {
      await api(
        '/admin/artists/' + id,
        { approved: verificationStatus === 'Approved' },
        'PATCH',
      );
      setArtists((rows) =>
        rows.map((a) => (a.id === id ? { ...a, verificationStatus } : a)),
      );
    } catch (e) {
      showToast(e.message, 'neutral');
    }
  }

  const updateComplaint = async (id, status, resolutionNote = '') => {
    try {
      await api('/admin/complaints/' + id, { status, resolutionNote }, 'PATCH');
    } catch (e) {
      showToast(e.message, 'neutral');
      return;
    }
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, status, resolutionNote: resolutionNote || c.resolutionNote }
          : c,
      ),
    );
    showToast(`Complaint marked ${status}`);
  };

  // Coupons
  async function addCoupon(coupon) {
    try {
      const row = await api('/admin/coupons', coupon);
      setCoupons((rows) => [row, ...rows]);
      return true;
    } catch (e) {
      showToast(e.message, 'neutral');
      return false;
    }
  }
  async function toggleCoupon(id) {
    try {
      const active = !coupons.find((c) => c.id === id).active;
      await api('/admin/coupons/' + id, { active }, 'PATCH');
      setCoupons((rows) =>
        rows.map((c) => (c.id === id ? { ...c, active } : c)),
      );
      return true;
    } catch (e) {
      showToast(e.message, 'neutral');
      return false;
    }
  }

  // Custom requests
  const updateCustomRequestStatus = async (id, status) => {
    try {
      await api('/artist/requests/' + id, { status }, 'PATCH');
    } catch (e) {
      showToast(e.message, 'neutral');
      return;
    }
    setCustomRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r)),
    );
    showToast(`Custom request ${status.toLowerCase()}`);
  };

  return (
    <StoreContext.Provider
      value={{
        reloadOrders,
        setConversations,
        flush: () => queue.current,
        products,
        artists,
        setArtists,
        orders,
        customers,
        setCustomers,
        complaints,
        setComplaints,
        coupons,
        setCoupons,
        customRequests,
        setCustomRequests,
        conversations,
        cart,
        wishlist,
        followedArtists,
        addresses,
        setAddresses,
        moodboards,
        setMoodboards,
        savedGiftBoxes,
        setSavedGiftBoxes,
        appliedCoupon,
        setAppliedCoupon,
        commissionRate,
        setCommissionRate,
        categories,
        setCategories,
        toast,
        showToast,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        toggleFollowArtist,
        getCartTotals,
        applyCouponCode,

        updateOrderStatus,
        fileOrderComplaint,
        addProduct,
        updateProduct,
        deleteProduct,
        setProductApproval,
        setArtistVerification,
        updateComplaint,
        addCoupon,
        toggleCoupon,
        updateCustomRequestStatus,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
};
