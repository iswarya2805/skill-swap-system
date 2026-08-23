import {useEffect,useState} from "react";
import API from "../services/api";
import "./admin.css";


function ManageTutorials(){


const [tutorials,setTutorials]=useState([]);



const fetchTutorials=async()=>{

try{

const res=await API.get("/admin/manage/tutorials");

setTutorials(res.data);


}catch(error){

console.log(error);

}

}



useEffect(()=>{

fetchTutorials();

},[]);



const deleteTutorial=async(id)=>{


if(window.confirm("Delete this tutorial?")){


try{

await API.delete(`/admin/manage/tutorials/${id}`);

fetchTutorials();


}catch(error){

console.log(error);

}


}


}




return(

<div>


<h1 className="dashboard-title">

Manage Tutorials

</h1>



<div className="table-box">


<table className="table admin-table">


<thead>

<tr>

<th>Skill</th>

<th>Title</th>

<th>Description</th>

<th>Video</th>

<th>Action</th>


</tr>


</thead>



<tbody>


{

tutorials.map(tutorial=>(


<tr key={tutorial._id}>


<td>
{tutorial.skill}
</td>


<td>
{tutorial.title}
</td>


<td>
{tutorial.description || "No Description"}
</td>



<td>


{
tutorial.videoUrl ?

<a 
href={tutorial.videoUrl}
target="_blank"
rel="noreferrer"
>
View
</a>

:

"No Video"

}


</td>



<td>


<button

className="delete-btn"

onClick={()=>deleteTutorial(tutorial._id)}

>

Delete

</button>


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


export default ManageTutorials;
