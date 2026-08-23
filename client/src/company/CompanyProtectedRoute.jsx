import {Navigate}from"react-router-dom";export default function CompanyProtectedRoute({children}){return sessionStorage.getItem("companyToken")?children:<Navigate to="/company/login" replace/>}
