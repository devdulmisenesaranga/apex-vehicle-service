import { createContext, useContext, useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize user from sessionStorage on mount
  useEffect(() => {
    const storedUser = sessionStorage.getItem("user");
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
      } catch (error) {
        console.error("Error parsing stored user:", error);
        sessionStorage.removeItem("user");
      }
    }
    setIsLoading(false);
  }, []);

  const loginMutation = useMutation({
    mutationFn: async (credentials) => {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/signIn.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });

      if (!res.ok) {
        const text = (await res.text()) || res.statusText;
        throw new Error(`${res.status}: ${text}`);
      }

      return res.json();
    },
    onSuccess: (loginResponse) => {
      if (
        loginResponse.status === "success" &&
        loginResponse.user_details?.length > 0
      ) {
        const userDetails = loginResponse.user_details[0];

        const transformedUser = {
          id: userDetails.user_id,
          username: `${userDetails.user_name}`,
          email: userDetails.user_email,
          // firstName: userDetails.user_fname,
          // lastName: userDetails.user_lname,
          nic: userDetails.user_nic,
          userTypeId: userDetails.user_type_id,
          userTypeName: userDetails.user_type_name,
          registrationDate: userDetails.user_reg_date,
          role: userDetails.user_type_name.toLowerCase(),
          description:userDetails.user_description,
        };

        sessionStorage.setItem("user", JSON.stringify(transformedUser));
        setUser(transformedUser);

        if (loginResponse.token || loginResponse.accessToken) {
          sessionStorage.setItem(
            "accessToken",
            loginResponse.token || loginResponse.accessToken
          );
        }
      }
    },
    onError: (error) => {
      console.error("Login error:", error);
      sessionStorage.removeItem("user");
      sessionStorage.removeItem("accessToken");
      setUser(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (credentials) => {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/updateUser.php`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(credentials),
        }
      );

      if (!res.ok) {
        const text = (await res.text()) || res.statusText;
        throw new Error(`${res.status}: ${text}`);
      }

      return res.json();
    },
    onSuccess: (updateResponse) => {

      if (
        updateResponse.status === "success" &&
        updateResponse.user_details?.length > 0
      ) {

        const userDetails = updateResponse.user_details[0];

        const transformedUser = {
          id: userDetails.user_id,
          username: `${userDetails.user_name}`,
          email: userDetails.user_email,
          // firstName: userDetails.user_fname,
          // lastName: userDetails.user_lname,
          nic: userDetails.user_nic,
          userTypeId: userDetails.user_type_id,
          userTypeName: userDetails.user_type_name,
          registrationDate: userDetails.user_reg_date,
          role: userDetails.user_type_name.toLowerCase(),
          description:userDetails.user_description,
        };

        sessionStorage.setItem("user", JSON.stringify(transformedUser));
        setUser(transformedUser);

        // Only update token if a new one is provided
        if (updateResponse.token || updateResponse.accessToken) {
          sessionStorage.setItem(
            "accessToken",
            updateResponse.token || updateResponse.accessToken
          );
        }
      }
    },
    onError: (error) => {
      console.error("Update error:", error);
      // Don't log out the user on update failure
      // Just let the component handle the error display
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      // Optional logout API call
      try {
        await fetch(`${import.meta.env.VITE_API_URL}/logout.php`, {
          method: "POST",
        });
      } catch (error) {
        console.warn("Logout API failed:", error);
      }
    },
    onSuccess: () => {
      sessionStorage.removeItem("user");
      sessionStorage.removeItem("accessToken");
      setUser(null);
    },
  });

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        loginMutation,
        logoutMutation,
        updateMutation,
        isAuthenticated: !!user,
        role: user?.role,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
