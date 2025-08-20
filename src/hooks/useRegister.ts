// src/hooks/useRegister.ts
import { useState } from "react";
import { trpc } from "../trpc";
import { useQueryClient } from "@tanstack/react-query";

export function useRegister(onSwitchToLogin: () => void) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const queryClient = useQueryClient();
  const registerMutation = trpc.register.useMutation({
    onSuccess: () => {
      console.log("Registration successful");
      alert("Registration successful!");
      setEmail("");
      setPassword("");
      queryClient.invalidateQueries({ queryKey: ["getUsers"] });
    },
    onError: (error) => {
      console.log("Registration error:", error);
      alert(`Registration failed: ${error.message}`);
    },
  });

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Submitting register form:", { email, password });
    registerMutation.mutate({ email, password });
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
  };

  const handleSwitchToLogin = () => {
    console.log("Switching to login");
    onSwitchToLogin();
  };

  return {
    email,
    password,
    isRegistering: registerMutation.isPending,
    isSuccess: registerMutation.isSuccess,
    isError: registerMutation.isError,
    error: registerMutation.error,
    handleRegister,
    handleEmailChange,
    handlePasswordChange,
    handleSwitchToLogin,
  };
}
