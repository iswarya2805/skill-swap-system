import { createContext, useEffect, useState } from "react";


export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  
  const [user, setUser] = useState(() => {
    // Sessions end when the browser tab/window is closed.
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    const storedUser = sessionStorage.getItem("user");

    if (!storedUser || storedUser === "null") {
      return null;
    }

    try {
      return JSON.parse(storedUser);
    } catch (error) {
      sessionStorage.removeItem("user");
      return null;
    }
  });


  /* =================================
     KEEP LOCAL STORAGE IN SYNC
  ================================= */

  useEffect(() => {
    if (user) {
      sessionStorage.setItem(
        "user",
        JSON.stringify(user)
      );
    } else {
      sessionStorage.removeItem("user");
    }
  }, [user]);


  /* =================================
     LOGIN
  ================================= */

  const login = (userData, token) => {
    sessionStorage.setItem("token", token);
    sessionStorage.setItem(
      "user",
      JSON.stringify(userData)
    );

    setUser(userData);
  };


  /* =================================
     LOGOUT
  ================================= */

  const logout = () => {
  sessionStorage.removeItem("token");
  sessionStorage.removeItem("user");
  setUser(null);
  window.location.href = "/";
};


  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
