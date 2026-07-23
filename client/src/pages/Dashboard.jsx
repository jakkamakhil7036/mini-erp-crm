import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

const Card = ({ label, value, to }) => (
  <Link
    to={to}
    className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow"
  >
    <p className="text-sm text-gray-500">{label}</p>
    <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
  </Link>
);

const Dashboard = () => {
  const [stats, setStats] = useState({
    customers: 0,
    products: 0,
    lowStock: 0,
    challans: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [customersRes, productsRes, lowStockRes, challansRes] = await Promise.all([
          api.get("/customers"),
          api.get("/products"),
          api.get("/products?lowStock=true"),
          api.get("/challans"),
        ]);
        setStats({
          customers: customersRes.data.length,
          products: productsRes.data.length,
          lowStock: lowStockRes.data.length,
          challans: challansRes.data.length,
        });
      } catch (err) {
        // silently ignore, cards default to 0
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Dashboard</h2>
      {loading ? (
        <p className="text-sm text-gray-500">Loading stats...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card label="Customers" value={stats.customers} to="/customers" />
          <Card label="Products" value={stats.products} to="/products" />
          <Card label="Low Stock" value={stats.lowStock} to="/inventory" />
          <Card label="Sales Challans" value={stats.challans} to="/challans" />
        </div>
      )}
    </div>
  );
};

export default Dashboard;
