import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom'

import Header        from './components/Header'
import Footer        from './components/Footer'
import Home          from './pages/Home'
import Products      from './pages/Products'
import Profile       from './pages/Profile'
import Cart          from './pages/Cart'
import ProductDetails from './pages/ProductDetails'
import Checkout      from './pages/Checkout'

import AdminLayout   from './pages/admin/AdminLayout'
import AdminLogin    from './pages/admin/AdminLogin'
import AdminProducts from './pages/admin/AdminProducts'
import AdminUsers    from './pages/admin/AdminUsers'
import AdminOrders   from './pages/admin/AdminOrders'

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<UserShell />}>
          <Route index              element={<Home />} />
          <Route path="ordering"    element={<Products />} />
          <Route path="products"    element={<Products />} />
          <Route path="profile"     element={<Profile />} />
          <Route path="cart"        element={<Cart />} />
          <Route path="product/:id" element={<ProductDetails />} />
          <Route path="checkout"    element={<Checkout />} />
        </Route>

        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin"       element={<AdminLayout />}>
          <Route index           element={<AdminProducts />} />
          <Route path="users"    element={<AdminUsers />} />
          <Route path="orders"   element={<AdminOrders />} />
          <Route path="requests" element={<AdminOrders />} />
        </Route>

      </Routes>
    </BrowserRouter>
  )
}

function UserShell() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default App
