import { LoginModel, User } from "@/types";
import api from "../axios";

export const authApi = {
  register: (data: User) => {
    return api.post("/auth/register", data);
  },
  login: (data: LoginModel) => {
    return api.post("/auth/login", data);
  },
};
