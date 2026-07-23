import React from "react";
import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="min-h-screen flex flex-col items-center justify-center text-center">
    <h1 className="text-4xl font-bold text-brand-700 mb-2">404</h1>
    <p className="text-gray-500 mb-4">Page not found</p>
    <Link to="/" className="text-brand-600 font-medium hover:underline">
      Go back home
    </Link>
  </div>
);

export default NotFound;
