import { useEffect, useState } from "react";
import Footer from "../components/Footer";
import API from "../services/api";
import "./EditProfile.css";
import { useNavigate } from "react-router-dom";
import { FaUser } from "react-icons/fa";


function EditProfile() {
const navigate = useNavigate();
const [formData,setFormData] = useState({

name:"",
bio:"",
location:"",
skillsOffered:"",
skillsWanted:"",
experienceLevel:"",
availability:"",
profileImage:""

});


const [image,setImage] = useState(null);
const [profileImage,setProfileImage] = useState(null);



useEffect(()=>{

fetchProfile();

},[]);



const fetchProfile = async()=>{

try{

const res = await API.get("/users/profile");


setFormData({

name:res.data.name || "",

bio:res.data.bio || "",

location:res.data.location || "",

skillsOffered:
res.data.skillsOffered?.join(", ") || "",

skillsWanted:
res.data.skillsWanted?.join(", ") || "",

experienceLevel:
res.data.experienceLevel || "",

availability:
res.data.availability || "",

profileImage:
res.data.profileImage || ""

});


}

catch(error){

console.log(error);

}

};





const handleChange=(e)=>{

setFormData({

...formData,

[e.target.name]:e.target.value

});

};





const handleImageChange=(e)=>{

setImage(e.target.files[0]);

};





const updateProfile=async(e)=>{

e.preventDefault();


try{


const data=new FormData();


data.append("name",formData.name);

data.append("bio",formData.bio);

data.append("location",formData.location);



data.append(

"skillsOffered",

JSON.stringify(

formData.skillsOffered

.split(",")

.map(skill=>skill.trim())

)

);



data.append(

"skillsWanted",

JSON.stringify(

formData.skillsWanted

.split(",")

.map(skill=>skill.trim())

)

);



data.append(

"experienceLevel",

formData.experienceLevel

);



data.append(

"availability",

formData.availability

);

if (image) {
  data.append("profileImage", image);
}


    const res =await API.put(
      "/users/profile",
      data,
      {
        headers:{
          "Content-Type":"multipart/form-data"
        }
      }
    );



alert("Profile Updated Successfully");

navigate("/dashboard");


}

catch(error){

  console.log(error);

  alert(
    error.response?.data?.message ||
    error.message ||
    "Something went wrong"
  );

}


};





return(

<>


<div className="edit-profile-page">


<div className="edit-profile-overlay"></div>



<div className="edit-profile-container">



<div className="edit-profile-card">



<h2 className="edit-profile-title">
Edit Profile
</h2>




<form onSubmit={updateProfile}>


{/* PROFILE IMAGE */}


<div className="profile-image-box">


{image || formData.profileImage ? (
  <img
    src={
      image
        ? URL.createObjectURL(image)
        : `http://localhost:5000${formData.profileImage}`
    }
    alt="Profile"
    className="profile-preview"
  />
) : (
  <div className="profile-placeholder">
    <FaUser />
  </div>
)}


<input
  id="profile-image-input"
  className="profile-image-input"
  type="file"
  accept="image/*"
  onChange={handleImageChange}
/>

<label htmlFor="profile-image-input" className="choose-image-btn">
  Choose Image
</label>


</div>





<input

className="edit-input"

name="name"

value={formData.name}

onChange={handleChange}

placeholder="Name"

/>





<textarea

className="edit-input"

rows="3"

name="bio"

value={formData.bio}

onChange={handleChange}

placeholder="Bio"

/>





<input

className="edit-input"

name="location"

value={formData.location}

onChange={handleChange}

placeholder="Location"

/>





<input

className="edit-input"

name="skillsOffered"

value={formData.skillsOffered}

onChange={handleChange}

placeholder="Skills you can teach (React, HTML, CSS)"

/>





<input

className="edit-input"

name="skillsWanted"

value={formData.skillsWanted}

onChange={handleChange}

placeholder="Skills you want to learn (Node, MongoDB)"

/>





<select

className="edit-input"

name="experienceLevel"

value={formData.experienceLevel}

onChange={handleChange}

>


<option value="">
Select Experience
</option>


<option>
Beginner
</option>


<option>
Intermediate
</option>


<option>
Advanced
</option>


</select>






<select

className="edit-input"

name="availability"

value={formData.availability}

onChange={handleChange}

>


<option value="">
Select Availability
</option>


<option>
Flexible
</option>


<option>
Weekdays
</option>


<option>
Weekends
</option>


</select>






<button className="edit-save-btn">

Update Profile

</button>




</form>



</div>



</div>



</div>



<Footer/>


</>


);


}


export default EditProfile;