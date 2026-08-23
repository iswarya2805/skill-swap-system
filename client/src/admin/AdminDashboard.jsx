import {useEffect,useState} from "react";
import API from "../services/api";
import "./admin.css";


function AdminDashboard(){


const [stats,setStats]=useState({

users:0,
swaps:0,
tutorials:0,
reviews:0

});



const fetchStats = async () => {
  try {
    const [usersRes, swapsRes, tutorialsRes, reviewsRes] =
      await Promise.all([
        API.get("/admin/manage/users"),
        API.get("/admin/manage/swaps"),
        API.get("/admin/manage/tutorials"),
        API.get("/admin/manage/reviews")
      ]);

    setStats({
      users: usersRes.data.length,
      swaps: swapsRes.data.length,
      tutorials: tutorialsRes.data.length,
      reviews: reviewsRes.data.length
    });
  } catch (error) {
    console.log("Dashboard data error:", error.response?.data || error);
  }
};



useEffect(()=>{

fetchStats();

},[]);



return(

<div>


<h1 className="dashboard-title">

Dashboard

</h1>



<div className="dashboard-grid">


<div className="card-box">

<h2>
{stats.users}
</h2>

<p>
Total Users
</p>

</div>




<div className="card-box">

<h2>
{stats.swaps}
</h2>

<p>
Total Swaps
</p>

</div>





<div className="card-box">

<h2>
{stats.tutorials}
</h2>

<p>
Total Tutorials
</p>

</div>





<div className="card-box">

<h2>
{stats.reviews}
</h2>

<p>
Total Reviews
</p>

</div>



</div>


</div>

)


}


export default AdminDashboard;