
import { useContext } from "react";
import { AuthContext } from "./AuthContextValue";

export function useAuth() {
  const context = useContext(AuthContext);

  if (context === undefined || context === null) {
    throw new Error(
      "useAuth must be used inside AuthProvider. Wrap your application with AuthProvider."
    );
  }

  return context;
}
