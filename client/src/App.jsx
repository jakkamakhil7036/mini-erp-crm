import React from "react";
import { Routes, Route } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import PrivateRoute from "./components/PrivateRoute";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Customers from "./pages/Customers";
import CustomerForm from "./pages/CustomerForm";
import CustomerDetails from "./pages/CustomerDetails";
import Products from "./pages/Products";
import Inventory from "./pages/Inventory";
import Challans from "./pages/Challans";
import ChallanForm from "./pages/ChallanForm";
import ChallanDetails from "./pages/ChallanDetails";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<PrivateRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />

          <Route element={<PrivateRoute roles={["Admin", "Sales", "Accounts"]} />}>
            <Route path="/customers" element={<Customers />} />
            <Route path="/customers/:id" element={<CustomerDetails />} />
          </Route>
          <Route element={<PrivateRoute roles={["Admin", "Sales"]} />}>
            <Route path="/customers/new" element={<CustomerForm />} />
            <Route path="/customers/:id/edit" element={<CustomerForm />} />
          </Route>

          <Route path="/products" element={<Products />} />

          <Route element={<PrivateRoute roles={["Admin", "Warehouse", "Accounts"]} />}>
            <Route path="/inventory" element={<Inventory />} />
          </Route>

          <Route path="/challans" element={<Challans />} />
          <Route path="/challans/:id" element={<ChallanDetails />} />
          <Route element={<PrivateRoute roles={["Admin", "Sales"]} />}>
            <Route path="/challans/new" element={<ChallanForm />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
