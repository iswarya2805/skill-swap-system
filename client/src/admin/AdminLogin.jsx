import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./admin.css";

function AdminLogin() {

    const navigate = useNavigate();

    const [formData,setFormData]=useState({
        email:"",
        password:""
    });

    const handleChange=(e)=>{

        setFormData({
            ...formData,
            [e.target.name]:e.target.value
        });

    };

    const handleSubmit=async(e)=>{

        e.preventDefault();

        try{

            const res=await API.post("/admin/login",formData);

            sessionStorage.setItem(
                "adminToken",
                res.data.token
            );

            sessionStorage.setItem(
                "admin",
                JSON.stringify(res.data.admin)
            );

            alert("Admin Login Successful");

            navigate("/admin/dashboard");

        }catch(error){

            alert(
                error.response?.data?.message || "Login Failed"
            );

        }

    };

    return(

<div className="admin-login-page">

<div className="admin-login-card">

<h2>Admin Login</h2>

<p>
Manage your Skill Swap Platform
</p>

<form onSubmit={handleSubmit}>

<input
type="email"
name="email"
placeholder="Email"
onChange={handleChange}
required
/>

<input
type="password"
name="password"
placeholder="Password"
onChange={handleChange}
required
/>

<button>
Login
</button>

</form>

</div>

</div>

    );

}

export default AdminLogin;
