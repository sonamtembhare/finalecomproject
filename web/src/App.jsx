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
import CustomerDashboard from './pages/customer/CustomerDashboard';
import CustomerLogin from './pages/customer/CustomerLogin';
import CustomerVerifyOtp from './pages/customer/CustomerVerifyOtp';
import CustomerOrders from './pages/customer/CustomerOrders';
import CustomerProfile from './pages/customer/CustomerProfile';

function PublicLayout() {
  return (
    <div className="public-shell">
      <PublicNavbar />
      <div className="flex-grow-1">
        <Outlet />
      </div>
      <PublicFooter />
    </div>
  );
}

function AdminLayout() {
  return (
    <div>
      <AdminNavbar />
      <Outlet />
    </div>
  );
}

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path='products/:id' element={<ProductDetails />} />
          <Route path='cart' element={<Cart />} />
          <Route path='order' element={<Order />} />
        </Route>
        {/* Admin sign-in only. Not linked from any public/customer page. */}
        <Route path='/login' element={<Login />} />
        <Route
          path='/admin'
          element={
            <AdminProtected>
              <AdminLayout />
            </AdminProtected>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path='dashboard' element={<AdminDashboard />} />
          <Route path='product' element={<AdminProduct />} />
          <Route path='users' element={<AdminUser />} />
          <Route path='orders' element={<AdminOrder />} />
        </Route>
        <Route path='/customer' element={<PublicLayout />}>
          <Route index element={<CustomerDashboard />} />
          <Route path='login' element={<CustomerLogin />} />
          <Route path='verify-otp' element={<CustomerVerifyOtp />} />
          <Route path='dashboard' element={<CustomerDashboard />} />
          <Route path='orders' element={<CustomerOrders />} />
          <Route path='orders/:orderId' element={<CustomerOrders />} />
          <Route path='profile' element={<CustomerProfile />} />
        </Route>
        <Route path='*' element={<h1>Page Not Found</h1>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
