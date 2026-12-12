import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import PublicNavbar from './components/public-navbar/PublicNavbar';
import PublicFooter from './components/public-footer/PublicFooter';
import Home from './pages/home/Home';
import Login from './pages/login/Login';
import ProductDetails from './pages/product-details/ProductDetails';
import Cart from './pages/cart/Cart';
import Order from './pages/order/Order';
import AdminNavbar from './components/admin-navbar/AdminNavbar';
import AdminDashboard from './pages/admin-dashboard/AdminDashboard';
import AdminProduct from './pages/admin-product/AdminProduct';
import AdminUser from './pages/admin-user/AdminUser';
import AdminOrder from './pages/admin-order/AdminOrder';
import AdminProtected from './components/admin-protected';

const PublicLayout = () => (
  <div className="public-shell">
    <PublicNavbar />
    <div className="flex-grow-1">
      <Outlet />
    </div>
    <PublicFooter />
  </div>
)

const App = () => {
  return <>

    <BrowserRouter>
      <Routes>
        <Route path='/' element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path='products/:id' element={<ProductDetails />} />
          <Route path='cart' element={<Cart />} />
          <Route path='order' element={<Order />} />
          <Route path='login' element={<Login />} />
        </Route>
        <Route path='/admin' element={<AdminProtected> <AdminNavbar /> <Outlet /> </AdminProtected>}>
          <Route index element={<AdminDashboard />} />
          <Route path='dashboard' element={<AdminDashboard />} />
          <Route path='product' element={<AdminProduct />} />
          <Route path='users' element={<AdminUser />} />
          <Route path='orders' element={<AdminOrder />} />
          {/* <Route path='login' element={<Login />} /> */}
        </Route>
        <Route path='*' element={<h1>Page Not Found</h1>} />
      </Routes>
    </BrowserRouter>
  </>
}

export default App