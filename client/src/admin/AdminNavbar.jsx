import {useNavigate} from "react-router-dom";
import "./admin.css";


function AdminNavbar(){

const navigate=useNavigate();


const logout=()=>{

sessionStorage.removeItem("adminToken");
sessionStorage.removeItem("admin");

navigate("/");

}


return(

<div className="admin-navbar">


<h3>
Admin Panel
</h3>


<button onClick={logout}>
Logout
</button>


</div>

)

}


export default AdminNavbar;
