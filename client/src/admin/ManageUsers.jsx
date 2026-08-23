import { useEffect, useState } from "react";
import { FaEnvelope, FaMapMarkerAlt, FaTimes } from "react-icons/fa";
import API from "../services/api";
import "./admin.css";

function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [search, setSearch] = useState("");
  const fetchUsers = async () => { try { const res = await API.get("/admin/manage/users"); setUsers(res.data); } catch (error) { console.log(error); } };
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const res = await API.get("/admin/manage/users");
        setUsers(res.data);
      } catch (error) {
        console.log(error);
      }
    };
    loadUsers();
  }, []);
  const deleteUser = async (id) => { if (window.confirm("Delete this user?")) { await API.delete(`/admin/manage/users/${id}`); setSelectedUser(null); fetchUsers(); } };
  const filteredUsers = users.filter((user) => [user.name, user.email, user.location].filter(Boolean).join(" ").toLowerCase().includes(search.toLowerCase()));

  return <div className="admin-page"><h1 className="dashboard-title">Users <span>({users.length})</span></h1><div className="admin-toolbar"><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email, or location" /><span>View and manage community accounts</span></div><div className="table-box"><table className="table admin-table"><thead><tr><th>Name</th><th>Email</th><th>Location</th><th>Experience</th><th>Status</th><th>Action</th></tr></thead><tbody>{filteredUsers.map((user) => <tr key={user._id}><td><button className="user-cell" onClick={() => setSelectedUser(user)}><span className="user-initial">{user.name?.charAt(0).toUpperCase()}</span><b>{user.name}</b></button></td><td>{user.email}</td><td>{user.location || "N/A"}</td><td>{user.experienceLevel}</td><td><span className={`status-pill ${user.isBlocked ? "blocked" : "active"}`}>{user.isBlocked ? "Blocked" : "Active"}</span></td><td><button className="delete-btn" onClick={() => deleteUser(user._id)}>Delete</button></td></tr>)}</tbody></table>{!filteredUsers.length && <p className="empty-state">No users found.</p>}</div>{selectedUser && <div className="user-detail-backdrop" onMouseDown={() => setSelectedUser(null)}><aside className="user-detail-panel" onMouseDown={(event) => event.stopPropagation()}><button className="detail-close" onClick={() => setSelectedUser(null)} aria-label="Close user details"><FaTimes /></button><div className="detail-avatar">{selectedUser.name?.charAt(0).toUpperCase()}</div><h2>{selectedUser.name}</h2><span className={`status-pill ${selectedUser.isBlocked ? "blocked" : "active"}`}>{selectedUser.isBlocked ? "Blocked" : "Active"}</span><p className="detail-contact"><FaEnvelope /> {selectedUser.email}</p><p className="detail-contact"><FaMapMarkerAlt /> {selectedUser.location || "Location not added"}</p><div className="detail-grid"><div><small>Experience</small><b>{selectedUser.experienceLevel || "Not added"}</b></div><div><small>Availability</small><b>{selectedUser.availability || "Flexible"}</b></div></div><div className="detail-section"><small>Bio</small><p>{selectedUser.bio || "No bio added yet."}</p></div><div className="detail-section"><small>Skills offered</small><div className="detail-tags">{selectedUser.skillsOffered?.length ? selectedUser.skillsOffered.map((skill) => <span key={skill}>{skill}</span>) : <em>None added</em>}</div></div><div className="detail-section"><small>Skills wanted</small><div className="detail-tags wanted">{selectedUser.skillsWanted?.length ? selectedUser.skillsWanted.map((skill) => <span key={skill}>{skill}</span>) : <em>None added</em>}</div></div></aside></div>}</div>;
}

export default ManageUsers;
