import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "./stores/auth-store";
import { useEffect } from "react";
import { env } from "./libs";
import axios from "axios";


export const App = () => {

  const location = useLocation();

  const {
    isAuthenticated,
    isLoading,
    setLoading,
    setUser,
    setAccessToken,
    clearAuth
  } = useAuthStore();

  useEffect(() => {
    let isMounted = true;

    const Auth = async () => {
      console.log("App Mount: Initializing authentication (direct axios)...");

      const tryRefreshToken = async (): Promise<string | null> => {
        try {
          console.log("App Mount: Attempting refresh (direct axios)...");
          const response = await Promise.race([
            axios.get<{ accessToken: string }>(
              `${env.be.url}/api/v1/auth/refresh`,
              {
                withCredentials: true    
              }
            ) as Promise<{ data: { accessToken: string } }>,
            new Promise((_, reject) => 
              setTimeout(() => reject(new Error("Request timeout!")), 10000)
            ),
          ]);

          console.log("DEBUG: Full Axios Response", response);

          // 'response' is inferred as 'unknown' by TypeScript, so we need to assert its type:
          if (
            typeof response === "object" &&
            response !== null &&
            "data" in response &&
            typeof (response as any).data === "object"
          ) {
            const apiResponse = response as { data: { accessToken?: string } };

            if (apiResponse.data?.accessToken) {
              console.log("Refresh successful, extracted new token.");
              return apiResponse.data.accessToken; 
            }
          }
          
          return null;
        } catch (error) {
          console.error(
            "App Mount: Error during refresh (direct axios):",
            error
          );
          return null;
        }
      }

      const fetchUserStatus = async (token: string): Promise<any | null> => {
        if (!token) return null;
        try {
          console.log("App Mount: Fetching user status (direct axios)...");
          const response = await Promise.race([
            axios.get(`${env.be.url}/api/v1/auth/account`, {
              headers: { Authorization: `Bearer ${token}` },
              withCredentials: true,
            }),
            new Promise((_, reject) => 
              setTimeout(() => reject(new Error("Request timeout!")), 10000)
            ),
          ]);
          
          if (
            typeof response === "object" &&
            response !== null &&
            "data" in response &&
            typeof (response as any).data === "object"
          ) {
            const responseBody = response as {  
              data: { isAuthenticated: boolean; user: any };
            };

            if (responseBody.data?.isAuthenticated && responseBody.data?.user) {
              return responseBody.data.user;
            }
          }
          return null;
        } catch (error) {
          console.error(
            "App Mount: Error fetching status (direct axios):",
            error
          );
          return null;
        }
      };

      const newAccessToken = await tryRefreshToken();

      if (isMounted) {
        if (newAccessToken) {
          console.log(
            "App Mount: Session valid, received new AT (direct axios)."
          );
          setAccessToken(newAccessToken);

          const userInfo = await fetchUserStatus(newAccessToken);
          if (isMounted) {
            if (userInfo) {
              setUser(userInfo);
              console.log(
                "App Mount: User info updated (direct axios):",
                userInfo
              );
            } else {
              console.warn(
                "App Mount: Could not fetch user info after refresh (direct axios)."
              );
              clearAuth();
            }
          }
        } else {
          clearAuth();
        }

        setLoading(false);
      }
    };

    if (isLoading) {
      Auth();
    }

    return () => {
      isMounted = false;
    }
  },[isLoading, setAccessToken, setUser, clearAuth, setLoading]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    if (location.pathname !== '/login' ) {
      console.log("App: Not authenticated. Redirecting to login (direct axios flow).");
      return <Navigate to="/login" state={{ from: location }} replace={true} />;
    }
  }


  return (
    <Outlet />
  );
};