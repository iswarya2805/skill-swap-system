import {useEffect,useState} from "react";
import API from "../services/api";
import "./admin.css";


function ManageSwaps(){


const [swaps,setSwaps]=useState([]);



const fetchSwaps=async()=>{

const res=await API.get("/admin/manage/swaps");

setSwaps(res.data);

}



useEffect(()=>{

fetchSwaps();

},[]);



return(

<div>


<h1 className="dashboard-title">
Manage Swap Requests
</h1>



<div className="table-box">


<table className="table admin-table">


<thead>

<tr>

<th>Sender</th>
<th>Receiver</th>
<th>Offer</th>
<th>Want</th>
<th>Status</th>

</tr>

</thead>



<tbody>


{
swaps.map(swap=>(


<tr key={swap._id}>


<td>
{swap.sender?.name}
</td>


<td>
{swap.receiver?.name}
</td>


<td>
{swap.senderSkill}
</td>


<td>
{swap.receiverSkill}
</td>


<td>
{swap.status}
</td>


</tr>


))
}


</tbody>


</table>


</div>


</div>


)


}


export default ManageSwaps;
