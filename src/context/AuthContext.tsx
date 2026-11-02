import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { User, AuthState } from "@/types";
import {
  TOKEN_KEY,
  USER_KEY,
  PRE_AUTH_TOKEN_KEY,
  TEMP_EMAIL_KEY,
} from "@/const";

interface AuthContextType extends AuthState {
  login: (token: string, user?: User) => void;
  setPreAuth: (preAuthToken: string, email: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    preAuthJwtToken: sessionStorage.getItem(PRE_AUTH_TOKEN_KEY),
    tempEmail: sessionStorage.getItem(TEMP_EMAIL_KEY),
    isAuthenticated: false,
    isLoading: true,
  });

  useEffect(() => {
    let storedToken = localStorage.getItem(TOKEN_KEY);
    const storedUser = localStorage.getItem(USER_KEY);

    // If no token exists yet, seed with provided session token
    if (!storedToken) {
      const activeDevToken =
        "eyJlbmMiOiJBMjU2R0NNIiwiYWxnIjoiZGlyIn0..u4S_hZ1vbiG2re75.hrs0be4SUiM-Y4-TsFOAk94byphb9_kLeeVmTBJY7-F9aJsNCEB1XoKZ3lvLyi5uE_ZVyO9knmBGs871Lz6bBbOA6FjBY7XKNvLN0E6KLftPDkpEVOdL9f_4ddAt_KE9yyFrmrc62l5a0m5oEt1qj-gFmAIWLujpRaF5F1Lk_MHNbrYk0IfZgb3aOXxrGh58yS_PZ4dzCngDWzg5A7w1iEMmYiUFj8v8Ih_PYFtb1fYJGmXVZMCOYT6a6xMoEM0pM58UBp6L_jfbLfhKAz2hqJ2ODA89TI4y_L33x7ibtP79svz3mD-Ilm6pfLk1PGYM7F35sT2VsE8tG6iiB9TtTwZscvakxIVGuPC6f3dhp0iR39B1A635lNASm2WAUmQygaJx40ZRqPnR5eZsch4ngDi4C1_LPo_MvtyVe6c.T7KrZhes2rJrYHMgBKQSVg";
      localStorage.setItem(TOKEN_KEY, activeDevToken);
      storedToken = activeDevToken;
    }

    if (storedToken) {
      let parsedUser: User | null = null;
      if (storedUser) {
        try {
          parsedUser = JSON.parse(storedUser);
        } catch {
          parsedUser = null;
        }
      }

      setState((prev) => ({
        ...prev,
        token: storedToken,
        user: parsedUser || {
          name: "Machine Owner",
          email: "owner@zmachine.et",
          role: "admin",
          avatar: "/logo.png",
        },
        isAuthenticated: true,
        isLoading: false,
      }));
    } else {
      setState((prev) => ({
        ...prev,
        isLoading: false,
      }));
    }
  }, []);

  const setPreAuth = (preAuthToken: string, email: string) => {
    sessionStorage.setItem(PRE_AUTH_TOKEN_KEY, preAuthToken);
    sessionStorage.setItem(TEMP_EMAIL_KEY, email);
    setState((prev) => ({
      ...prev,
      preAuthJwtToken: preAuthToken,
      tempEmail: email,
    }));
  };

  const login = (token: string, user?: User) => {
    localStorage.setItem(TOKEN_KEY, token);
    sessionStorage.removeItem(PRE_AUTH_TOKEN_KEY);
    sessionStorage.removeItem(TEMP_EMAIL_KEY);

    const activeUser: User = user || {
      name: "Machine Owner",
      email: state.tempEmail || "owner@zmachine.et",
      role: "admin",
      avatar: "/logo.png",
    };

    localStorage.setItem(USER_KEY, JSON.stringify(activeUser));

    setState((prev) => ({
      ...prev,
      token,
      user: activeUser,
      isAuthenticated: true,
      preAuthJwtToken: null,
      tempEmail: null,
      isLoading: false,
    }));
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(PRE_AUTH_TOKEN_KEY);
    sessionStorage.removeItem(TEMP_EMAIL_KEY);

    setState({
      user: null,
      token: null,
      preAuthJwtToken: null,
      tempEmail: null,
      isAuthenticated: false,
      isLoading: false,
    });
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        setPreAuth,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
